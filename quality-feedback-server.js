// Server-only quality feedback. No conversation or user-supplied free text.
const {randomUUID,randomBytes,createHmac,createHash,timingSafeEqual}=require('node:crypto');
const {originAllowed}=require('./ai-request-security');
const FEATURES=new Set('home study study-summary study-audio study-flashcards study-quiz study-plan study-pdf study-check tutor practice tools prompts guide teacher teacher-worksheet teacher-assessment teacher-plan teacher-video teacher-material preschool preschool-activity preschool-image preschool-motion play classroom creation history special sign-language higher-education curriculum literacy information'.split(' '));
const REASONS=new Set('none technical incorrect slow usability accessibility idea other http-5xx http-429'.split(' '));
const ZONES=new Set(['none','primary','middle','high','epal','special','preschool','higher']);
const DEVICES=new Set(['mobile','desktop','tablet','unknown']);
const BROWSERS=new Set(['chrome','safari','firefox','edge','other']);
const secret=randomBytes(32),limits=new Map();
const PREFIX='quality-v1/';
function env(){return process.env.VERCEL_ENV==='production'?'production':'preview'}
function hash(v){return createHash('sha256').update(String(v)).digest()}
function equal(a,b){return timingSafeEqual(hash(a),hash(b))}
function rate(req,kind,max,globalMax){
  const now=Date.now(),minute=Math.floor(now/60000);
  for(const [k,v] of limits)if(v.minute!==minute)limits.delete(k);
  if(limits.size>2000)return false;
  const ip=String(req.headers?.['x-vercel-forwarded-for']||req.socket?.remoteAddress||'unknown').split(',')[0];
  const id=createHmac('sha256',secret).update(ip).digest('hex');
  const keys=[kind+':'+id,kind+':global'];
  if(keys.some((k,i)=>(limits.get(k)?.count||0)>=[max,globalMax][i]))return false;
  keys.forEach(k=>limits.set(k,{minute,count:(limits.get(k)?.count||0)+1}));return true;
}
function validate(b){
  if(!b||typeof b!=='object'||Array.isArray(b)||Object.keys(b).some(k=>!['feature','kind','rating','reason','zone','grade','subject','topic','device','browser','lang'].includes(k)))return null;
  if(!FEATURES.has(b.feature)||!['rating','report','automatic'].includes(b.kind)||!REASONS.has(b.reason))return null;
  if(b.kind==='rating'&&(!Number.isInteger(b.rating)||b.rating<1||b.rating>5))return null;
  if(b.kind!=='rating'&&b.rating!==0)return null;
  if(b.kind==='automatic'&&!['http-5xx','http-429'].includes(b.reason))return null;
  if(b.kind==='report'&&['none','http-5xx','http-429'].includes(b.reason))return null;
  if(b.kind==='rating'&&['http-5xx','http-429'].includes(b.reason))return null;
  const safe=(s,max)=>typeof s==='string'&&s.length<=max&&/^(?:[a-z0-9][a-z0-9_-]*)?$/i.test(s)?s:'';
  if(b.kind==='automatic')return {feature:b.feature,kind:b.kind,rating:0,reason:b.reason,zone:'none',grade:'',subject:'',topic:-1,device:'unknown',browser:'other',lang:'el'};
  return {feature:b.feature,kind:b.kind,rating:b.rating,reason:b.reason,zone:ZONES.has(b.zone)?b.zone:'none',grade:safe(b.grade,8),subject:safe(b.subject,80),topic:Number.isInteger(b.topic)&&b.topic>=0&&b.topic<=500?b.topic:-1,device:DEVICES.has(b.device)?b.device:'unknown',browser:BROWSERS.has(b.browser)?b.browser:'other',lang:b.lang==='en'?'en':'el'};
}
function auth(){
  const token=process.env.BLOB_READ_WRITE_TOKEN;
  const storeId=token?.split('_')[3];
  if(token&&storeId)return {token,storeId};
  if(process.env.VERCEL_OIDC_TOKEN&&process.env.BLOB_STORE_ID)return {token:process.env.VERCEL_OIDC_TOKEN,storeId:process.env.BLOB_STORE_ID.replace(/^store_/,'')};
  throw Error('storage_not_configured');
}
// Isolated Blob HTTP adapter, matching the Vercel Blob SDK v12 request format.
async function blob(path,options={}){
  const {token,storeId}=auth();
  const r=await fetch('https://vercel.com/api/blob'+path,{...options,headers:{authorization:'Bearer '+token,'x-vercel-blob-store-id':storeId,'x-api-version':'12','x-api-blob-request-id':randomUUID(),'x-api-blob-request-attempt':'0',...options.headers},signal:AbortSignal.timeout(8000),redirect:'error',cache:'no-store'});
  if(!r.ok)throw Error('storage_unavailable');
  return r.json();
}
function prefix(){return PREFIX+env()+'/'}
function makePath(record){
  // Encoded, non-identifying structured fields allow listing without N additional reads.
  const data=Buffer.from(JSON.stringify(record)).toString('base64url');
  return prefix()+record.at.slice(0,10)+'/'+randomUUID()+'_'+data+'.json';
}
function parsePath(path){
  if(typeof path!=='string'||!path.startsWith(prefix()))return null;
  const m=path.match(/\/[0-9a-f-]{36}_([A-Za-z0-9_-]+)\.json$/);
  if(!m)return null;
  try{const x=JSON.parse(Buffer.from(m[1],'base64url').toString('utf8'));const v=validate(Object.fromEntries(Object.entries(x).filter(([k])=>!['at','deployment'].includes(k))));if(!v||!Number.isFinite(Date.parse(x.at)))return null;return {...v,at:x.at,deployment:typeof x.deployment==='string'?x.deployment.slice(0,40):''}}catch{return null}
}
async function save(record){
  const path=makePath(record),body=JSON.stringify(record);
  const x=await blob('/?'+new URLSearchParams({pathname:path}),{method:'PUT',body,headers:{'x-vercel-blob-access':'private','x-content-type':'application/json','content-type':'application/json','x-add-random-suffix':'0','x-allow-overwrite':'0','x-content-length':String(Buffer.byteLength(body))}});
  if(x.pathname!==path||!String(x.url||'').includes('.private.blob.vercel-storage.com/'))throw Error('private_write_not_confirmed');
}
async function listPage(month,cursor){
  const params=new URLSearchParams({prefix:prefix()+month,limit:'1000'});
  if(cursor)params.set('cursor',cursor);
  const data=await blob('?'+params,{method:'GET'});
  if(!Array.isArray(data.blobs))throw Error('invalid_storage_response');
  return {records:data.blobs.map(x=>parsePath(x.pathname)).filter(Boolean),cursor:data.hasMore&&typeof data.cursor==='string'?data.cursor:null};
}
async function handler(req,res){
  res.setHeader('Cache-Control','private, no-store, max-age=0');
  res.setHeader('X-Robots-Tag','noindex, nofollow');
  if(req.method!=='POST'){res.setHeader('Allow','POST');return res.status(405).json({error:'method_not_allowed'})}
  if(!originAllowed(req))return res.status(403).json({error:'origin'});
  if(!String(req.headers?.['content-type']||'').toLowerCase().startsWith('application/json'))return res.status(415).json({error:'content_type'});
  if(!req.body||typeof req.body!=='object'||Array.isArray(req.body)||Buffer.byteLength(JSON.stringify(req.body))>2048)return res.status(400).json({error:'payload'});
  if(process.env.QUALITY_FEEDBACK_DISABLED==='1')return res.status(503).json({error:'disabled'});
  if(req.body.action==='list'){
    if(!rate(req,'admin',10,40))return res.status(429).json({error:'rate'});
    const admin=process.env.QUALITY_ADMIN_KEY,provided=String(req.headers?.authorization||'');
    if(!admin||admin.length<32)return res.status(503).json({error:'admin_not_configured'});
    if(!equal(provided,'Bearer '+admin))return res.status(401).json({error:'unauthorized'});
    const month=req.body.month,cursor=req.body.cursor;
    if(typeof month!=='string'||!/^20\d{2}-(0[1-9]|1[0-2])$/.test(month)||cursor!=null&&(typeof cursor!=='string'||cursor.length>1024))return res.status(400).json({error:'filter'});
    try{return res.status(200).json(await listPage(month,cursor))}catch{return res.status(503).json({error:'storage_unavailable'})}
  }
  const record=validate(req.body);
  if(!record)return res.status(400).json({error:'invalid_feedback'});
  if(!rate(req,record.kind==='automatic'?'auto':'feedback',record.kind==='automatic'?2:5,record.kind==='automatic'?12:40))return res.status(429).json({error:'rate'});
  record.at=new Date().toISOString();
  record.deployment=String(process.env.VERCEL_GIT_COMMIT_SHA||'').replace(/[^a-f0-9]/gi,'').slice(0,12);
  try{await save(record);return res.status(201).json({saved:true})}catch{return res.status(503).json({error:'storage_unavailable'})}
}
module.exports=handler;
module.exports.validate=validate;
module.exports.makePath=makePath;
module.exports.parsePath=parsePath;
