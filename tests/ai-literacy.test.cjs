const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const {data,links,title,label}=require('../ai-literacy-map');
test('19 bilingual competence topics with genuine interactive practice and grounded feature links',()=>{
assert.equal(data.rows.length,19);
assert.deepEqual(data.domains.map(([id])=>data.rows.filter(r=>r.id[0]===id).length),[7,4,4,4]);
assert.equal(new Set(data.rows.map(r=>r.id)).size,19);
const manifest=JSON.parse(fs.readFileSync('scripts/public-site-manifest.json','utf8'));
for(const path of ['ai-literacy.html','en/ai-literacy.html','ai-literacy.css','ai-literacy-map.js','ai-literacy.js','ai-literacy-illustration.svg'])assert.ok(manifest.publicFiles.includes(path));
for(const r of data.rows){
assert.equal(r.title.length,2);assert.equal(r.desc.length,2);assert.equal(r.scenario.length,2);
assert.equal(r.options.length,3);assert.equal(r.options.filter(o=>o.good).length,1);
for(const o of r.options){assert.equal(o.text.length,2);assert.equal(o.feedback.length,2);}
for(const ref of r.refs){assert.ok(data.activities[ref]);assert.ok(links[ref].includes(r.id));const url=data.activities[ref][2];const path=url.split(/[?#]/)[0].slice(1);assert.ok(fs.existsSync(path)||fs.existsSync(path+'.html'));}
for(const p of ['ai-literacy.html','en/ai-literacy.html']){const html=fs.readFileSync(p,'utf8');assert.ok(html.includes('id="'+r.id+'"'));assert.ok(html.includes('data-practice="'+r.id+'"'));}
}
assert.ok(!links['reading-corner']&&!links.hackathon);assert.ok(!links.media.includes('C4'),'Do not conflate provenance and copyright');
assert.deepEqual(data.rows.find(r=>r.id==='C2').refs,['visual','video']);
assert.equal(title('C2','el'),'Οπτικοποίηση και πρωτότυπα');
assert.doesNotMatch(label('app','el'),/\b[ECMS][1-7]\b/);
const home=fs.readFileSync('navigator-home.js','utf8');
assert.match(home,/19 ικανότητες και εκπαιδευτικές δραστηριότητες/);assert.match(home,/shell\.insertBefore\(literacy, more\)/);
assert.doesNotMatch(home.slice(home.indexOf('function trustMarkup()'),home.indexOf('function ensureSection(')),/ai-literacy\.html/);
assert.match(fs.readFileSync('ai-scenarios.html','utf8'),/requestedRoute&&Object\.prototype\.hasOwnProperty\.call\(PATHS,requestedRoute\)/);
assert.match(fs.readFileSync('creation-missions.js','utf8'),/literacy\.title\(id,language\)/);
});
test('compact public learning view is free of internal audit language',()=>{
for(const p of ['ai-literacy.html','en/ai-literacy.html']){
 const html=fs.readFileSync(p,'utf8');
 assert.equal((html.match(/<details class="domain domain-/g)||[]).length,4);
 assert.equal((html.match(/<details class="skill-detail">/g)||[]).length,19);
 assert.equal((html.match(/class="practice-option"/g)||[]).length,57);
 assert.equal((html.match(/class="mini-lab"/g)||[]).length,4);
 assert.match(html,/src="\/ai-literacy-illustration\.svg"/);assert.match(html,/src="\/ai-literacy\.js"/);
 assert.doesNotMatch(html,/<details class="domain[^>]*\sopen(?:[\s>])/);
 assert.doesNotMatch(html,/Κενό στις παλαιότερες|Δεν τεκμηριώθηκε άμεση|Υπάρχουσα αντιστοίχιση|Νέα μικρή άσκηση|Gap in earlier activities|No direct prior activity|Existing activity link|New short exercise|class="skill-code"|class="status (?:direct|partial|gap)"/);
}
const js=fs.readFileSync('ai-literacy.js','utf8');assert.match(js,/if\(inner\)inner\.open=true/);assert.doesNotMatch(js,/\bfetch\s*\(|localStorage|sessionStorage/);
});
