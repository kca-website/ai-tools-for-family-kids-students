// Shared server-only request guard. No cookies, accounts or prompt logging.
const { createHmac, randomBytes } = require('node:crypto');
const { isIP } = require('node:net');
const localSecret = randomBytes(32);
const counters = new Map();
const payloadLimits = Object.freeze({
  'tutor-assistant': 384 * 1024, 'teacher-assistant': 384 * 1024,
  'source-summary': 64 * 1024, 'primary-ai-review': 64 * 1024,
  'check-ai-answer': 64 * 1024, 'preschool-activity': 16 * 1024,
  'preschool-image': 16 * 1024
});
const env = () => process.env.VERCEL_ENV || 'development';
const deployed = () => ['production','preview'].includes(env());
const flag = name => /^(1|true|on)$/i.test(String(process.env[name] || ''));
function limit(name, fallback) {
  const raw = String(process.env[name] || '');
  const value = Number(raw);
  return /^\d+$/.test(raw) && Number.isSafeInteger(value) && value > 0 ? value : fallback;
}
function header(req, name) {
  const h = req.headers || {};
  const v = h[name] ?? Object.entries(h).find(([key]) => key.toLowerCase() === name)?.[1];
  return typeof v === 'string' ? v.trim() : '';
}
function originAllowed(req) {
  if (header(req,'sec-fetch-site').toLowerCase() === 'cross-site') return false;
  const origin = header(req,'origin');
  if (!origin) return !deployed();
  const canonical = ['https://www.aitools4kids.gr','https://aitools4kids.gr'];
  if (canonical.includes(origin)) return true;
  if (env() === 'production') return false;
  if (env() === 'preview') return [process.env.VERCEL_URL,process.env.VERCEL_BRANCH_URL].filter(Boolean).some(host => origin === 'https://' + host);
  try {
    const url = new URL(origin);
    return url.origin === origin && ['localhost','127.0.0.1'].includes(url.hostname) && ['http:','https:'].includes(url.protocol);
  } catch { return false; }
}
function clientIp(req) {
  const raw = deployed() ? (header(req,'x-vercel-forwarded-for') || header(req,'x-forwarded-for')) : String(req.socket?.remoteAddress || 'local');
  const ip = raw.split(',')[0].trim();
  return isIP(ip) ? ip : 'unknown';
}
function buckets(req, endpoint, now, secret) {
  const minute = Math.floor(now / 60000);
  const day = Math.floor(now / 86400000);
  const date = new Date(now);
  const nextMonth = Date.UTC(date.getUTCFullYear(),date.getUTCMonth()+1,1);
  const ip = createHmac('sha256',secret).update(clientIp(req)).digest('hex');
  const prefix = 'a4k:guard:v1:' + env() + ':';
  const minuteTtl = Math.ceil(((minute+1)*60000-now)/1000);
  const specs = [
    [prefix+'ip:'+minute+':'+ip,limit('AI_API_IP_PER_MINUTE',60),minuteTtl],
    [prefix+'global:'+minute,limit('AI_API_GLOBAL_PER_MINUTE',240),minuteTtl],
    [prefix+'day:'+day,limit('AI_API_GLOBAL_DAILY_LIMIT',3000),Math.ceil(((day+1)*86400000-now)/1000)],
    [prefix+'month:'+date.toISOString().slice(0,7),limit('AI_API_GLOBAL_MONTHLY_LIMIT',30000),Math.ceil((nextMonth-now)/1000)]
  ];
  if(endpoint==='preschool-image') specs.unshift([prefix+'image:'+minute+':'+ip,limit('AI_API_IMAGE_PER_MINUTE',8),minuteTtl]);
  return specs;
}
// Check all counters and increment atomically only if all limits allow the request.
const LUA = "for i,k in ipairs(KEYS) do if tonumber(redis.call('GET',k) or '0') >= tonumber(ARGV[2*i-1]) then return i end end; for i,k in ipairs(KEYS) do local n=redis.call('INCR',k); if n==1 then redis.call('EXPIRE',k,ARGV[2*i]) end end; return 0";
async function takeDistributed(specs,url,token) {
  const parsed = new URL(url);
  if(parsed.protocol!=='https:' || parsed.username || parsed.password || parsed.search || parsed.hash) throw Error('invalid_rate_store');
  const response = await fetch(url,{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(['EVAL',LUA,specs.length,...specs.map(s=>s[0]),...specs.flatMap(s=>[s[1],s[2]])]),signal:AbortSignal.timeout(2500),cache:'no-store'});
  if(!response.ok) throw Error('rate_store_unavailable');
  const data = await response.json();
  if(!Number.isInteger(data.result) || data.result<0 || data.result>specs.length) throw Error('rate_store_invalid');
  return data.result;
}
function takeLocal(specs,now) {
  // Best effort only: distinct serverless instances do not share memory.
  if(counters.size>1000) for(const [key,value] of counters) if(value.expires<=now) counters.delete(key);
  if(counters.size>=10000) throw Error('local_rate_capacity');
  for(let i=0;i<specs.length;i++){
    const [key,max] = specs[i], entry=counters.get(key);
    if(entry && entry.expires>now && entry.count>=max) return i+1;
  }
  for(const [key,,ttl] of specs){
    const entry=counters.get(key);
    if(entry && entry.expires>now) entry.count++;
    else counters.set(key,{count:1,expires:now+ttl*1000});
  }
  return 0;
}
function fail(res,status,error,message,retryAfter) {
  if(retryAfter) res.setHeader('Retry-After',String(retryAfter));
  res.status(status).json({error,message});
  return false;
}
async function protectAiRequest(req,res,endpoint) {
  if(req.method!=='POST') return true;
  res.setHeader('Cache-Control','no-store');
  if(!originAllowed(req)) return fail(res,403,'cross_site_request_blocked','Μη επιτρεπόμενη προέλευση αιτήματος.');
  const type=header(req,'content-type').split(';')[0].toLowerCase();
  if((deployed() || type) && type!=='application/json') return fail(res,415,'unsupported_media_type','Χρησιμοποίησε application/json.');
  const cap=payloadLimits[endpoint];
  if(!cap) return fail(res,500,'invalid_endpoint','Η λειτουργία δεν είναι διαθέσιμη.');
  if(Number(header(req,'content-length'))>cap) return fail(res,413,'payload_too_large','Το αίτημα είναι πολύ μεγάλο.');
  if(!req.body || typeof req.body!=='object' || Array.isArray(req.body)) return fail(res,400,'invalid_payload','Μη έγκυρο αίτημα.');
  try {
    if(Buffer.byteLength(JSON.stringify(req.body),'utf8')>cap) return fail(res,413,'payload_too_large','Το αίτημα είναι πολύ μεγάλο.');
  } catch { return fail(res,400,'invalid_payload','Μη έγκυρο αίτημα.'); }
  if(flag('AI_API_DISABLED')) return fail(res,503,'ai_temporarily_disabled','Η λειτουργία AI δεν είναι προσωρινά διαθέσιμη.');
  const url=process.env.UPSTASH_REDIS_REST_URL,token=process.env.UPSTASH_REDIS_REST_TOKEN,secret=process.env.AI_RATE_LIMIT_SECRET;
  const complete=!!(url && token && secret && secret.length>=32);
  try {
    if(!complete && (url || token || flag('AI_RATE_LIMIT_REQUIRED'))) throw Error('rate_store_not_configured');
    const now=Date.now(), specs=buckets(req,endpoint,now,complete?secret:localSecret);
    const rejected=complete?await takeDistributed(specs,url,token):takeLocal(specs,now);
    if(rejected) return fail(res,429,'ai_rate_limited','Το όριο χρήσης AI εξαντλήθηκε προσωρινά. Δοκίμασε αργότερα.',Math.max(1,specs[rejected-1][2]));
  } catch {
    return fail(res,503,'ai_rate_limit_unavailable','Η λειτουργία AI δεν είναι προσωρινά διαθέσιμη.',60);
  }
  return true;
}
module.exports={protectAiRequest,originAllowed};
