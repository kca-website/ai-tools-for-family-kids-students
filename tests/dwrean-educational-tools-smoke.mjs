import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const context=vm.createContext({});
vm.runInContext(read('data.js'),context);
const {TOOLS,PATHS}=vm.runInContext('({TOOLS,PATHS})',context);
const ids=["dwrean-voice-studio","audacity-openvino","stellarium","avogadro","openboard","tux-paint","crossword-labs"];
const expected={"primary":{"guardian":["dwrean-voice-studio","audacity-openvino","stellarium","openboard","tux-paint","crossword-labs"],"student":["tux-paint"]},"middle":{"guardian":["dwrean-voice-studio","audacity-openvino","stellarium","avogadro","openboard","crossword-labs"],"student":["stellarium","avogadro"]},"high":{"guardian":["dwrean-voice-studio","audacity-openvino","stellarium","avogadro","openboard","crossword-labs"],"student":["stellarium","avogadro"]}};
const publicFiles=new Set(JSON.parse(read('scripts/public-site-manifest.json')).publicFiles);
for(const id of ids){assert.ok(publicFiles.has('tools/'+id+'.html'),id+' missing from Vercel public manifest');const t=TOOLS[id];assert.ok(t);assert.ok(t.nutritionFacts.costEl&&t.nutritionFacts.costEn&&t.nutritionSources.length>=2);assert.ok(t.freeUseLabelEl&&t.minAgeNoteEn&&t.discoverySource.startsWith('https://www.dwrean.net/'));const page=read('tools/'+id+'.html');assert.ok(page.includes('data-lang="el"')&&page.includes('data-lang="en"')&&page.includes('dwrean.net'));assert.ok(read('tools/index.html').includes(id+'.html'));assert.ok(read('sitemap.xml').includes(id+'.html'));for(const z of ['primary','middle','high'])for(const role of ['guardian','student'])assert.equal(PATHS[z][role].tools.some(e=>e.toolId===id),expected[z][role].includes(id),z+' '+role+' '+id);if(t.minAge===18)for(const z of ['primary','middle','high'])assert.ok(!PATHS[z].student.tools.some(e=>e.toolId===id));}
assert.ok(!TOOLS['free-audiobook-maker']);assert.ok(!read('tools/index.html').includes('free-audiobook-maker.html'));assert.ok(read('preschool.html').includes('/tools/tux-paint.html'));
assert.equal(TOOLS['dwrean-voice-studio'].url, 'https://www.dwrean.net/2026/12/dwrean-voice-studio-greek-text-to-speech.html');
assert.ok(read('tools/dwrean-voice-studio.html').includes('class="btn" href="https://www.dwrean.net/2026/12/dwrean-voice-studio-greek-text-to-speech.html"'));
console.log('Dwrean catalogue, age paths, bilingual pages and source attribution passed');
