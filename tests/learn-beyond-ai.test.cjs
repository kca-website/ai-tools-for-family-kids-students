"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const E=require("../learn-beyond-ai.js");
const root=path.resolve(__dirname,"..");
const ids=new Set();
function checkBilingual(b){assert.equal(typeof b.el,"string");assert.equal(typeof b.en,"string");}
function assertQuestion(q,skills){
  assert(!ids.has(q.id),q.id);ids.add(q.id);checkBilingual(q.prompt);checkBilingual(q.solution);
  assert(q.prompt.el&&q.prompt.en&&q.solution.el&&q.solution.en);
  q.hints.forEach(checkBilingual);
  assert(Number.isFinite(q.answer));
  if(q.type==="choice"){assert(Number.isInteger(q.answer)&&q.answer>=0&&q.answer<q.options.length);q.options.forEach(checkBilingual);}
  else assert.equal(q.type,"number");
}
for(const p of E.packs){
  checkBilingual(p.title);checkBilingual(p.desc);checkBilingual(p.reflection);p.checks.forEach(checkBilingual);
  for(const k of p.skills){checkBilingual(k.title);[k.baseline,...k.practice,k.checkpoint,...k.transfer,k.retest].forEach(q=>assertQuestion(q));checkBilingual(k.example.prompt);checkBilingual(k.example.solution);assert(k.practice.length>=3);assert(k.transfer.length>=2);}
  // Perfect path: no help leaks into checks; support fades; early advance after two unassisted successes.
  let s=E.session(p);
  assert.equal(E.hint(s),null);
  assert.equal(E.submit(s,"").kind,"invalid");
  while(s.phase==="baseline"){const q=E.current(s);assert.equal(E.submit(s,q.answer).record.correct,true);assert.equal(E.submit(s,q.answer).kind,"locked");assert(E.next(s));}
  assert.deepEqual(s.support,[1,1]);
  while(["example","practice","checkpoint"].includes(s.phase)){
    if(s.phase==="example"){assert(E.startPractice(s));continue;}
    const q=E.current(s);if(s.phase==="checkpoint"){assert.equal(E.cap(s),0);assert.equal(E.hint(s),null);}
    assert(E.submit(s,q.answer).record.independent);assert(E.next(s));
  }
  assert.equal(s.checkpoint.length,2);assert(s.checkpoint.every(r=>r.independent));
  assert.deepEqual(s.support,[0,0]);assert.equal(s.practice.length,4);assert.equal(s.phase,"confidence");
  assert(E.confidence(s,"high"));
  while(s.phase==="transfer"){assert.equal(E.cap(s),0);assert.equal(E.hint(s),null);assert(E.submit(s,E.current(s).answer).record.correct);assert(E.next(s));}
  assert.equal(s.phase,"reflection");assert(E.reflect(s,[true,false,true]));assert.equal(s.phase,"report");
  assert.deepEqual(E.score(s.transfer),{correct:4,total:4});
  // Diagnostic prioritisation: first skill correct and second skipped should practise second first.
  s=E.session(p);E.submit(s,E.current(s).answer);E.next(s);E.submit(s,null,true);E.next(s);
  assert.deepEqual(s.order,[1,0]);assert(E.startPractice(s));assert.equal(E.cap(s),2);
  // All skip/error paths: hints capped, retries allowed, report reached without false successes.
  s=E.session(p);while(s.phase==="baseline"){E.submit(s,null,true);E.next(s);}
  while(["example","practice","checkpoint"].includes(s.phase)){
    if(s.phase==="example"){assert(E.startPractice(s));continue;}
    if(s.phase==="checkpoint"){assert.equal(E.cap(s),0);assert.equal(E.hint(s),null);E.submit(s,null,true);E.next(s);continue;}
    const q=E.current(s);const cap=E.cap(s);assert.equal(E.hint(s),null);E.declareStuck(s);for(let n=0;n<cap;n++)assert(E.hint(s));assert.equal(E.hint(s),null);const wrong=q.type==="number"?q.answer+1:(q.answer+1)%q.options.length;assert.equal(E.submit(s,wrong).kind,"retry");assert.equal(E.submit(s,wrong).record.correct,false);E.next(s);}
  assert.equal(s.checkpoint.length,2);assert(s.checkpoint.every(r=>!r.correct));assert.equal(s.practice.length,6);assert(s.practice.every(r=>!r.correct&&r.hints===2));E.confidence(s,null);
  while(s.phase==="transfer"){E.submit(s,null,true);E.next(s);}
  E.reflect(s,[]);assert.equal(s.phase,"report");assert.deepEqual(E.score(s.transfer),{correct:0,total:4});
  // Separate review: new unique questions, independent of stored data.
  s=E.session(p,"retest");while(s.phase==="retest"){assert.equal(E.hint(s),null);E.submit(s,E.current(s).answer);E.next(s);}
  assert.equal(s.phase,"report");assert.deepEqual(E.score(s.retest),{correct:2,total:2});
}
assert.equal(ids.size,64);
assert.equal(E.numeric("2 700"),2700);assert.equal(E.numeric("4,5"),4.5);assert(Number.isNaN(E.numeric("garbage")));
assert.equal(E.numeric("2.700"),2700);assert.equal(E.numeric("2,700","en"),2700);
assert.equal(E.numeric("2,7"),2.7);assert.equal(E.numeric("2.7","en"),2.7);
assert.equal(E.numeric("2 700"),2700);assert.equal(E.numeric("2.700,50"),2700.5);assert.equal(E.numeric("2,700.50","en"),2700.5);
assert(Number.isNaN(E.numeric("2.70")));assert(Number.isNaN(E.numeric("2 70")));
for(const p of E.packs)for(const k of p.skills)for(const q of [k.baseline,...k.practice,k.checkpoint,...k.transfer,k.retest])if(q.type==="choice"){
  const order=E.session(p).optionOrder[q.id];assert.deepEqual([...order].sort((a,b)=>a-b),q.options.map((_,i)=>i));
}
for(const locale of ["el","en"]){
  const s=E.session(E.findPack("math"),"learn",locale);s.phase="transfer";s.index=2;
  assert.equal(E.current(s).id,"m-t3");
  assert.equal(E.submit(s,locale==="el"?"2,700":"2.700").kind,"invalid");
  assert(E.submit(s,locale==="el"?"2.700":"2,700").record.correct);
}
const manifest=JSON.parse(fs.readFileSync(path.join(root,"scripts/public-site-manifest.json"))).publicFiles;
assert.equal(new Set(manifest).size,manifest.length);
const vercel=JSON.parse(fs.readFileSync(path.join(root,"vercel.json")));
for(const p of ["learn-beyond-ai.html","en/learn-beyond-ai.html"]){
  const html=fs.readFileSync(path.join(root,p),"utf8");assert(html.includes("data-local-only-chrome"));assert(html.includes("connect-src 'none'"));
  assert(manifest.includes(p));
  for(const m of html.matchAll(/<(?:script|link)\b[^>]*?\b(?:src|href)\s*=\s*["'](\/(?!\/)[^"']+\.(?:js|css))["']/gi)){assert(manifest.includes(m[1].slice(1)),m[1]);assert(fs.existsSync(path.join(root,m[1].slice(1))));}
  assert(vercel.headers.some(h=>h.source==="/"+p&&h.headers.some(x=>x.key==="Content-Security-Policy"&&x.value.includes("connect-src 'none'"))));
}
assert(fs.readFileSync(path.join(root,"scripts/build-public-site.mjs"),"utf8").includes("|learn-beyond-ai)"));
for(const p of ["navigator-home.js","site-chrome.js","index.html","tsanta.html","en/lesson-kit.html","practice.html","sitemap.xml"])assert(fs.readFileSync(path.join(root,p),"utf8").includes("learn-beyond-ai.html"),p);
console.log("PASS: 64 unique bilingual questions, all four subjects, perfect/skipped/wrong routes, adaptive priority and fading, no check hints, reflection/retest, public manifest, CSP, chrome/home/kit/practice links and sitemap.");
