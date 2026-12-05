import fs from 'node:fs';
import assert from 'node:assert/strict';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
for(const prefix of ['', 'en/']){
 const p=read(prefix+'privacy-policy.html'),t=read(prefix+'ai-transparency.html');
 assert.match(p,/dpa\.gr\/el\/polites\/katagelia_stin_arxi/);
 assert.match(p,/Google Gemini/);assert.doesNotMatch(t,/2\.5 Flash-Lite/);
 assert.match(t,/data-ai-provider-status/);assert.match(read('ai-disclosure.js'),/fetch\('\/api\/tutor-assistant'/);
}
assert.match(read('data.js'),/"erla": \{[\s\S]{0,300}minAge: 13,/);
assert.match(read('tools/erla.html'),/https:\/\/erla\.app\/terms/);
assert.match(read('teacher-assistant.html'),/\['gel','epal'\]\.includes\(context\.value\)/);
assert.match(read('tutor.js'),/classroom\.enabled && !classroom\.liveAi/);
console.log('Trust and safety disclosure static checks passed');
