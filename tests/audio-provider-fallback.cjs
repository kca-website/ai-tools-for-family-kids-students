const assert=require('node:assert/strict');
const {generateChat,modelSequenceFor}=require('../ai-provider-router');
const saved={...process.env};const original=global.fetch;
Object.assign(process.env,{CLOUDFLARE_LLM_ACCOUNT_ID:'account',CLOUDFLARE_LLM_AI_TOKEN:'token',GROQ_API_KEY:'token',GEMINI_API_KEY:'test',GEMINI_PRODUCTION_MODEL:'gemini-2.5-flash-lite',AI_PROVIDER_ORDER:'cloudflare,groq,gemini',SMART_AI_ROUTING_ENABLED:'0'});
delete process.env.AI_GEMINI_ENABLED;
(async()=>{try{
 assert.ok(!modelSequenceFor('gemini','balanced').includes('gemini-2.5-flash-lite'));
 const calls=[];global.fetch=async(url)=>{calls.push(String(url));return new Response(JSON.stringify(String(url).includes('googleapis')?{candidates:[{content:{parts:[{text:'Complete lesson response'}]},finishReason:'STOP'}]}:{error:{message:'rate limited'}}),{status:String(url).includes('googleapis')?200:429});};
 const request={messages:[{role:'user',content:'Source lesson'}]};
 const denied=await generateChat(request);
 assert.equal(denied.ok,false);assert.equal(calls.length,2);assert.ok(!calls.some(u=>u.includes('googleapis')));
 const direct=await generateChat({...request,providerOrder:['gemini']});
 assert.equal(direct.ok,false);assert.equal(calls.length,2);
 process.env.AI_GEMINI_ENABLED='approved';calls.length=0;
 const result=await generateChat(request);assert.equal(result.ok,true);assert.equal(result.provider,'gemini');assert.equal(calls.length,3);assert.ok(!calls.some(u=>u.includes('2.5-flash-lite')));
 global.fetch=async()=>new Response(JSON.stringify({candidates:[{content:{parts:[{text:'unsupported'}]},finishReason:'STOP'}]}),{status:200});
 const invalid=await generateChat({...request,providerOrder:['gemini'],validateText:t=>t==='supported'});assert.equal(invalid.ok,false);assert.equal(invalid.error,'invalid_output');
 console.log('PASS: no unapproved Gemini, explicit approval control, obsolete model skipped, invalid lesson rejected');
}finally{global.fetch=original;for(const k of Object.keys(process.env))if(!(k in saved))delete process.env[k];Object.assign(process.env,saved)}})().catch(e=>{console.error(e);process.exitCode=1});
