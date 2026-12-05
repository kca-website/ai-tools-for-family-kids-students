const test=require('node:test');
const assert=require('node:assert/strict');
const {protectAiRequest,originAllowed}=require('../ai-request-security');
function req(overrides={}){return {method:'POST',headers:{'content-type':'application/json',origin:'https://www.aitools4kids.gr','x-forwarded-for':'192.0.2.7'},socket:{remoteAddress:'192.0.2.7'},body:{prompt:'school question'},...overrides};}
function res(){return {code:200,headers:{},setHeader(k,v){this.headers[k]=v;},status(c){this.code=c;return this;},json(v){this.body=v;return this;}};}
test('request guard validation, shared rate limits and outage handling',async()=>{
  process.env.VERCEL_ENV='production';
  assert.equal(originAllowed(req({headers:{}})),false);
  assert.equal(originAllowed(req({headers:{origin:'https://evil.example'}})),false);
  assert.equal(originAllowed(req({headers:{origin:'http://localhost:3000'}})),false);
  assert.equal(originAllowed(req()),true);
  let r=res();assert.equal(await protectAiRequest(req({headers:{origin:'https://evil.example'}}),r,'tutor-assistant'),false);assert.equal(r.code,403);
  r=res();assert.equal(await protectAiRequest(req({headers:{origin:'https://www.aitools4kids.gr','content-type':'text/plain'}}),r,'tutor-assistant'),false);assert.equal(r.code,415);
  r=res();assert.equal(await protectAiRequest(req({body:{text:'α'.repeat(200000)}}),r,'tutor-assistant'),false);assert.equal(r.code,413);
  r=res();assert.equal(await protectAiRequest(req({body:[]}),r,'tutor-assistant'),false);assert.equal(r.code,400);
  process.env.AI_API_IP_PER_MINUTE='2';
  r=res();assert.equal(await protectAiRequest(req(),r,'tutor-assistant'),true);assert.equal(r.headers['Cache-Control'],'no-store');
  r=res();assert.equal(await protectAiRequest(req(),r,'teacher-assistant'),true);
  r=res();assert.equal(await protectAiRequest(req(),r,'preschool-image'),false);assert.equal(r.code,429);assert.ok(Number(r.headers['Retry-After'])>0);
  process.env.AI_RATE_LIMIT_REQUIRED='1';
  r=res();assert.equal(await protectAiRequest(req(),r,'tutor-assistant'),false);assert.equal(r.code,503);
  delete process.env.AI_RATE_LIMIT_REQUIRED;
  process.env.AI_API_DISABLED='1';
  r=res();assert.equal(await protectAiRequest(req(),r,'tutor-assistant'),false);assert.equal(r.code,503);
  assert.equal(await protectAiRequest(req({method:'GET'}),res(),'tutor-assistant'),true);
  delete process.env.AI_API_DISABLED;
  delete process.env.AI_API_IP_PER_MINUTE;
  delete process.env.VERCEL_ENV;
});
