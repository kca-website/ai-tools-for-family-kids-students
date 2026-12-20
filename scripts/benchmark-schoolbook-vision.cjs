const {generateVisionChat}=require('../schoolbook-vision');
const fixtures=require('./vision-fixtures.json');
(async()=>{
 const provider=process.argv[3];
 if(process.argv[2]!=='--run'||!['cloudflare','groq'].includes(provider)){
 console.log('Dry run: '+fixtures.length+' synthetic fixtures. To execute: node scripts/benchmark-schoolbook-vision.cjs --run cloudflare|groq (may incur charges).');return;
 }
 const verified=new Set(String(process.env.SCHOOLBOOK_VISION_FREE_PROVIDERS||'').split(',').map(p=>p.trim()));
 if(!verified.has(provider)){console.error('No confirmed free-only account for this provider. No request sent.');process.exitCode=1;return;}
 let passed=0;
 for(const f of fixtures){
  const begin=Date.now();
  const r=await generateVisionChat({providers:[provider],maxTokens:350,messages:[{role:'user',content:[{type:'text',text:'Transcribe only visible text, keeping each row and event associated with its values. Return JSON {"figures":[{"id":"f1","text":"exact text"}]}.'},{type:'image',mimeType:'image/png',data:f.data}]}],validateText:t=>{try{return typeof JSON.parse(t).figures[0].text==='string'&&JSON.parse(t).figures[0].id==='f1';}catch{return false;}}});
  const t=r.ok?JSON.parse(r.text).figures[0].text:'';
  const ok=r.ok&&f.expected.every(x=>t.includes(x));if(ok)passed++;
  console.log(JSON.stringify({fixture:f.name,ok,ms:Date.now()-begin,status:r.status,transcription:t,requiresManualAssociationReview:true}));
 }
 console.log(passed+'/'+fixtures.length+' passed string checks; manually verify spatial associations.');if(passed!==fixtures.length)process.exitCode=1;
})().catch(e=>{console.error(e.message);process.exitCode=1;});
