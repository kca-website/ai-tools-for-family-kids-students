const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const {data,links}=require('../ai-literacy-map');
test('19 final framework competences, bilingual activities and explicit evidence boundaries',()=>{
assert.equal(data.rows.length,19);
assert.deepEqual(data.domains.map(([id])=>data.rows.filter(r=>r[0][0]===id).length),[7,4,4,4]);
assert.equal(new Set(data.rows.map(r=>r[0])).size,19);
const manifest=JSON.parse(fs.readFileSync('scripts/public-site-manifest.json','utf8'));
for(const path of ['ai-literacy.html','en/ai-literacy.html','ai-literacy.css','ai-literacy-map.js'])assert.ok(manifest.publicFiles.includes(path));
for(const [id,el,en,status,refs,taskEl,taskEn] of data.rows){
assert.ok(el&&en&&taskEl&&taskEn);assert.ok(['direct','partial','gap'].includes(status));assert.equal(status==='gap',refs.length===0);
for(const ref of refs){assert.ok(data.activities[ref]);assert.ok(links[ref].includes(id));const url=data.activities[ref][2];assert.ok(fs.existsSync(url.split('?')[0].slice(1)));}
for(const p of ['ai-literacy.html','en/ai-literacy.html'])assert.ok(fs.readFileSync(p,'utf8').includes('id="'+id+'"'));
}
assert.ok(!links['reading-corner']&&!links.hackathon,'Do not infer AI literacy from generic project skills');
const home=fs.readFileSync('navigator-home.js','utf8');
assert.match(home,/19 ικανότητες και εκπαιδευτικές δραστηριότητες/);
assert.match(home,/homeV11LiteracyTitle/);
assert.match(home,/shell\.insertBefore\(literacy, more\)/);
assert.doesNotMatch(home.slice(home.indexOf('function trustMarkup()'),home.indexOf('function ensureSection(')),/ai-literacy\.html/);
assert.match(fs.readFileSync('ai-scenarios.html','utf8'),/path-level link/);
assert.match(fs.readFileSync('creation-missions.js','utf8'),/Partial EU–OECD AILit link/);
});

test('compact literacy layout keeps four accessible domains and 19 expandable competence targets',()=>{
 for(const p of ['ai-literacy.html','en/ai-literacy.html']){const html=fs.readFileSync(p,'utf8');assert.equal((html.match(/<details class="domain domain-/g)||[]).length,4);assert.equal((html.match(/<details class="skill-detail">/g)||[]).length,19);assert.match(html,/src="\/ai-literacy-illustration\.svg"/);assert.match(html,/src="\/ai-literacy\.js"/);assert.doesNotMatch(html,/<details class="domain[^>]*\sopen(?:[\s>])/);}
 assert.match(fs.readFileSync('ai-literacy.js','utf8'),/el\.tagName==='DETAILS'\)el\.open=true/);
});
