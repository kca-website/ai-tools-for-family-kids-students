import {createHash} from 'node:crypto';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';

// Curated URLs already cited in the catalogue's 2026-12-07 evidence ledger.
// Fingerprints are change signals, never findings about age, safety or legality.
export const sources = [
  {id:'openai-eu-terms',url:'https://openai.com/policies/eu-terms-of-use/'},
  {id:'google-account-age',url:'https://support.google.com/accounts/answer/1350409?hl=en-gl'},
  {id:'google-gemini-access',url:'https://support.google.com/gemini/answer/16275805'},
  {id:'microsoft-copilot-age',url:'https://support.microsoft.com/el-gr/privacy/microsoft-copilot/young-people'},
  {id:'microsoft-copilot-terms',url:'https://www.microsoft.com/en-us/copilot/termsofuse'},
  {id:'anthropic-policies',url:'https://www.anthropic.com/policy'},
  {id:'canva-terms',url:'https://www.canva.com/policies/terms-of-use/'}
];
const allowed = new Set(sources.map(s=>new URL(s.url).hostname));
allowed.add('www.openai.com'); allowed.add('anthropic.com'); allowed.add('canva.com');
export function normalise(text) {
  return text.replace(/<!--[\s\S]*?-->/g,' ').replace(/<(script|style|noscript|svg)\b[^>]*>[\s\S]*?<\/\1\s*>/gi,' ')
    .replace(/<[^>]*>/g,' ').replace(/&nbsp;|&#160;/gi,' ').replace(/\s+/g,' ').trim();
}
export const fingerprint = text => createHash('sha256').update(normalise(text)).digest('hex');
export function compare(current, previous) {
  if(current.status!=='observed') return 'unverified';
  if(!previous||previous.status!=='observed'||previous.url!==current.url||previous.finalURL!==current.finalURL||previous.algorithm!==current.algorithm) return 'baseline';
  return current.hash===previous.hash?'unchanged-fingerprint':'review-required';
}
async function probe(source) {
  let url=source.url;
  const fail=(reason,http)=>({...source,status:'unverified',reason,...(http?{http}:{})});
  try {
    const signal=AbortSignal.timeout(20000);
    for(let i=0;i<5;i++){
      const target=new URL(url);
      if(target.protocol!=='https:'||target.username||target.password||target.port||!allowed.has(target.hostname)) return fail('redirect-outside-allowlist');
      const response=await fetch(url,{signal,redirect:'manual',headers:{'accept':'text/html,text/plain','user-agent':'aitools4kids-terms-watch/1.0 (public change monitor)'}});
      if([301,302,303,307,308].includes(response.status)){
        const location=response.headers.get('location'); await response.body?.cancel();
        if(!location)return fail('redirect-without-location',response.status);
        url=new URL(location,url).href; continue;
      }
      if(!response.ok){await response.body?.cancel(); return fail('http-unverified',response.status);}
      if(!/^(text\/html|text\/plain|application\/xhtml\+xml)\b/i.test(response.headers.get('content-type')||'')){
        await response.body?.cancel(); return fail('unsupported-content');
      }
      const reader=response.body.getReader(), chunks=[]; let bytes=0;
      while(true){const {done,value}=await reader.read();if(done)break; bytes+=value.byteLength; if(bytes>4_000_000){await reader.cancel();return fail('response-too-large');}chunks.push(value);}
      const text=normalise(Buffer.concat(chunks).toString('utf8'));
      if(text.length<500||/^(?:just a moment|access denied|attention required|verify you are human)\b/i.test(text))return fail('insufficient-or-challenge-content');
      return {...source,status:'observed',finalURL:url,http:response.status,algorithm:'normalized-html-text-v1',hash:createHash('sha256').update(text).digest('hex')};
    }
    return fail('redirect-limit');
  }catch{return fail('network-unverified');}
}
export async function main() {
  const priorPath=process.argv[2]; let previous=[];
  if(priorPath){try{const prior=JSON.parse(await readFile(priorPath,'utf8')); if(prior.schema!==1||!Array.isArray(prior.sources))throw Error('invalid schema'); previous=prior.sources;}catch(e){if(e.code!=='ENOENT')throw e;}}
  const priorById=new Map(previous.map(row=>[row.id,row]));
  const rows=await Promise.all(sources.map(probe));
  const results=rows.map(row=>{const before=priorById.get(row.id); const last=before?.status==='observed'?before:before?.lastObservation; return {...row,change:compare(row,last),...(row.status!=='observed'&&last?{lastObservation:{id:last.id,url:last.url,finalURL:last.finalURL,algorithm:last.algorithm,hash:last.hash,status:last.status}}:{})};});
  const report={schema:1,generatedAt:new Date().toISOString(),scope:'Pilot: public source text fingerprints; not a legal review or age-policy finding',sources:results};
  const out=resolve('qa/results/terms-watch'); await mkdir(out,{recursive:true});
  await writeFile(resolve(out,'report.json'),JSON.stringify(report,null,2)+'\n');
  await writeFile(resolve(out,'summary.md'),['# Terms watch pilot','Content changes and failures must be manually reviewed. An unchanged fingerprint does not establish unchanged policy.','',...results.map(r=>'- '+r.id+': '+r.change+' — '+(r.reason||r.status)+' — '+r.url),''].join('\n'));
  console.log(results.map(r=>r.id+': '+r.change).join('\n'));
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url) await main();
