import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('independent safety policy and all learning paths',()=>{
 const ctx=vm.createContext({});
 vm.runInContext(read('data.js')+'\nglobalThis.tools=TOOLS;',ctx);
 vm.runInContext(read('learning-paths-data.js')+'\nglobalThis.paths=LEARNING_PATHS;',ctx);
 for(const id of ['chatgpt','perplexity']){
   const t=ctx.tools[id];assert.equal(t.minAge,13);assert.equal(t.minorRecommendation,'adult_preparation_only');assert.equal(t.independentSafety.rating,'unacceptable');assert.match(t.independentSafety.url,/^https:\/\/institute\.commonsensemedia\.org\//);
   const html=read('tools/'+id+'.html');assert.match(html,/data-independent-safety="unacceptable"/);assert.match(html,/Σύνδεσμος μόνο για ενήλικες/);
 }
 for(const id of ['gemini','gemini-education']) {
   const t=ctx.tools[id]; assert.equal(t.independentSafety.rating,'high'); assert.equal(t.minorRecommendation,'adult_preparation_only');
   assert.match(read('tools/'+id+'.html'),/data-independent-safety="high"/);
 }
 assert.equal(ctx.tools['gemini'].relatedSafetyAssessments[0].scope,'Gemini Under 13');
 assert.notEqual(ctx.tools['chatgpt-edu'].minorRecommendation,'adult_preparation_only','Do not conflate distinct products');
 assert.ok(Object.keys(ctx.paths).length>200);
 for(const [id,steps] of Object.entries(ctx.paths)) for(const step of steps) assert.ok(!['chatgpt','perplexity','gemini','gemini-education'].includes(step.toolId),id);
 assert.match(read('app.js'),/if \(tool\.minorRecommendation === "adult_preparation_only"\) return false/);
 assert.match(read('app.js'),/Ανεξάρτητη ασφάλεια/);
});
