const test=require('node:test'),assert=require('node:assert/strict');
const handler=require('../quality-feedback-server');
const valid={feature:'study-audio',kind:'rating',rating:2,reason:'technical',zone:'middle',grade:'b',subject:'physics-b-gymnasiou',topic:4,device:'mobile',browser:'safari',lang:'el'};
test('valid rating and private path roundtrip',()=>{const r={...handler.validate(valid),at:'2026-12-17T11:00:00.000Z',deployment:'abcdef123456'};assert.deepEqual(handler.parsePath(handler.makePath(r)),r)});
test('rejects unknown fields and invalid ratings',()=>{assert.equal(handler.validate({...valid,comment:'private'}),null);assert.equal(handler.validate({...valid,rating:6}),null);assert.equal(handler.validate({...valid,feature:'unknown'}),null);assert.equal(handler.validate({...valid,kind:'automatic',rating:0,reason:'technical'}),null)});
test('filters arbitrary identifiers and does not store raw text',()=>{const x=handler.validate({...valid,subject:'a@example.com',grade:'some private information',topic:999});assert.equal(x.subject,'');assert.equal(x.grade,'');assert.equal(x.topic,-1)});
test('GET never exposes data',async()=>{let code;const res={setHeader(){},status(s){code=s;return this},json(x){return x}};await handler({method:'GET'},res);assert.equal(code,405)});
test('admin requires server secret',async()=>{const old=process.env.QUALITY_ADMIN_KEY;delete process.env.QUALITY_ADMIN_KEY;let code;const res={setHeader(){},status(s){code=s;return this},json(x){return x}};try{await handler({method:'POST',headers:{'content-type':'application/json',origin:'https://www.aitools4kids.gr'},body:{action:'list',month:'2026-12'}},res);assert.equal(code,503)}finally{if(old!==undefined)process.env.QUALITY_ADMIN_KEY=old}});

test('automatic failures cannot retain school or device context',()=>{const r=handler.validate({...valid,kind:'automatic',rating:0,reason:'http-5xx'});assert.equal(r.zone,'none');assert.equal(r.subject,'');assert.equal(r.device,'unknown');assert.equal(r.topic,-1)});
test('mock storage acknowledges only a confirmed private write',async()=>{
 const old=process.env.BLOB_READ_WRITE_TOKEN,original=global.fetch;
 process.env.BLOB_READ_WRITE_TOKEN='vercel_blob_rw_mockstore_test';
 let code,data,request;
 const res={setHeader(){},status(s){code=s;return this},json(x){data=x;return x}};
 const req={method:'POST',headers:{'content-type':'application/json',origin:'https://www.aitools4kids.gr'},body:valid};
 try{
  global.fetch=async (url,opts)=>{request={url,opts};const pathname=new URL(url).searchParams.get('pathname');return {ok:true,json:async()=>({pathname,url:'https://mockstore.private.blob.vercel-storage.com/'+pathname})}};
  await handler(req,res);assert.equal(code,201);assert.equal(data.saved,true);assert.equal(request.opts.headers['x-vercel-blob-access'],'private');
  global.fetch=async(url)=>({ok:true,json:async()=>({pathname:new URL(url).searchParams.get('pathname'),url:'https://mockstore.public.blob.vercel-storage.com/test'})});
  await handler(req,res);assert.equal(code,503);assert.equal(data.saved,undefined);
 }finally{global.fetch=original;if(old===undefined)delete process.env.BLOB_READ_WRITE_TOKEN;else process.env.BLOB_READ_WRITE_TOKEN=old}
});
test('unauthenticated or incorrect admin key never calls storage',async()=>{
 const old=process.env.QUALITY_ADMIN_KEY,original=global.fetch;
 process.env.QUALITY_ADMIN_KEY='x'.repeat(48);let called=false,code;
 global.fetch=async()=>{called=true;throw Error('should not run')};
 try{await handler({method:'POST',headers:{'content-type':'application/json',origin:'https://www.aitools4kids.gr',authorization:'Bearer invalid'},body:{action:'list',month:'2026-12'}},{setHeader(){},status(s){code=s;return this},json(x){return x}});assert.equal(code,401);assert.equal(called,false)}
 finally{global.fetch=original;if(old===undefined)delete process.env.QUALITY_ADMIN_KEY;else process.env.QUALITY_ADMIN_KEY=old}
});
