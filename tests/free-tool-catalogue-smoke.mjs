import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const context=vm.createContext({});
vm.runInContext(read('data.js'),context);
const {TOOLS,PATHS}=vm.runInContext('({TOOLS,PATHS})',context);
const ids=["whisper","google-scholar","clipchamp","adobe-podcast","microsoft-designer","elevenlabs"];
const publicFiles=new Set(JSON.parse(read('scripts/public-site-manifest.json')).publicFiles);
for(const id of ids){assert.ok(publicFiles.has('tools/'+id+'.html'),id+' missing from Vercel public manifest');const t=TOOLS[id];assert.ok(t);assert.ok(t.nutritionFacts.costEl&&t.nutritionFacts.costEn&&t.nutritionSources.length>=2);assert.ok(t.freeUseLabelEl&&t.freeUseLabelEn&&t.minAgeNoteEn);assert.match(read('tools/'+id+'.html'),/data-lang="en"/);assert.ok(read('tools/index.html').includes(id+'.html'));assert.ok(read('sitemap.xml').includes(id+'.html'));assert.equal(t.minAge,id==='google-scholar'?15:18);for(const zone of ['primary','middle','high']){assert.equal(PATHS[zone].student.tools.some(e=>e.toolId===id),id==='google-scholar'&&zone==='high');assert.equal(PATHS[zone].guardian.tools.some(e=>e.toolId===id),id!=='google-scholar'||zone==='high')}}
console.log('New tool catalogue data, age placement and page links passed');
