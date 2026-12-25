const test=require('node:test');
const assert=require('node:assert/strict');
const {generateVisionChat,MODELS}=require('../schoolbook-vision');
const image={type:'image',mimeType:'image/png',data:'iVBORw0KGgo='};
const messages=[{role:'user',content:[{type:'text',text:'Transcribe f1'},image]}];
const valid=JSON.stringify({figures:[{id:'f1',text:'3/7'}]});
const response=(content,reason='stop')=>new Response(JSON.stringify({choices:[{finish_reason:reason,message:{content}}]}));
const run=(options)=>generateVisionChat({messages,validateText:t=>t===valid,...options});
test('vision transport and 429 fallback exclude Gemini',async()=>{
 process.env.SCHOOLBOOK_VISION_FREE_PROVIDERS='cloudflare,groq';process.env.CLOUDFLARE_LLM_ACCOUNT_ID='mock';process.env.CLOUDFLARE_LLM_AI_TOKEN='mock';process.env.GROQ_API_KEY='mock';
 const calls=[];
 const r=await run({providers:['gemini','cloudflare','groq'],fetchImpl:async(url,options)=>{
 const b=JSON.parse(options.body);calls.push(url);
 assert.equal(b.messages[0].content[1].image_url.url,'data:image/png;base64,'+image.data);
 assert.equal(b.response_format.type,'json_object');
 if(url.includes('cloudflare')){assert.equal(b.model,MODELS.cloudflare);assert.equal(b.store,false);return new Response('{}',{status:429});}
 assert.equal(b.model,MODELS.groq);return response(valid);
 }});
 assert.equal(r.provider,'groq');assert.equal(r.text,valid);assert.equal(calls.length,2);
});
test('invalid output falls back and incomplete output fails closed',async()=>{
 let i=0;
 const r=await run({fetchImpl:async()=>++i===1?response('not JSON'):response(valid,'length')});
 assert.equal(r.ok,false);assert.equal(i,2);
});
test('safety refusal stops fallback',async()=>{
 let i=0;const r=await run({fetchImpl:async()=>{i++;return response('','content_filter');}});
 assert.equal(r.error,'content_blocked');assert.equal(i,1);
});
test('reject multiple images and unsupported providers',async()=>{
 const fetchImpl=async()=>{assert.fail('unexpected request');};
 assert.equal((await run({messages:[{role:'user',content:[image,image]}],fetchImpl})).status,400);
 assert.equal((await run({providers:['gemini'],fetchImpl})).status,503);
});
test('missing credentials fail closed',async()=>{
 delete process.env.CLOUDFLARE_LLM_AI_TOKEN;delete process.env.GROQ_API_KEY;
 assert.equal((await run({fetchImpl:async()=>{assert.fail('unexpected request');}})).status,503);
});

test('no verified free provider means no request even with credentials',async()=>{
 process.env.CLOUDFLARE_LLM_AI_TOKEN='mock';process.env.GROQ_API_KEY='mock';
 delete process.env.SCHOOLBOOK_VISION_FREE_PROVIDERS;
 let count=0;
 const r=await run({fetchImpl:async()=>{count++;throw Error('unexpected network request');}});
 assert.equal(r.status,503);assert.equal(count,0);
});
