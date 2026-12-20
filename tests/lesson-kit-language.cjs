const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const greek=read('tsanta.html'),english=read('en/lesson-kit.html');
assert.match(english,/<html lang="en"/);
assert.match(english,/Create a kit of tools for a lesson/);
assert.match(greek,/hreflang="en" href="https:\/\/www.aitools4kids.gr\/en\/lesson-kit.html"/);
assert.deepEqual([...greek.matchAll(/\bid="([^"]+)"/g)].map(x=>x[1]).sort(),[...english.matchAll(/\bid="([^"]+)"/g)].map(x=>x[1]).sort());
for(const page of [greek,english]){
 assert.match(page,/src="\/site-chrome.js"/);
 assert.match(page,/connect-src 'none'/);
 assert.match(page,/form-action 'none'/);
}
const config=JSON.parse(read('vercel.json'));
for(const target of ['/tsanta.html','/en/lesson-kit.html']){
 const policy=config.headers.find(x=>x.source===target).headers.find(h=>h.key==='Content-Security-Policy').value;
 assert.match(policy,/connect-src 'none'/);
 assert.match(policy,/img-src 'self' data:/);
}
assert.ok(JSON.parse(read('scripts/public-site-manifest.json')).publicFiles.includes('en/lesson-kit.html'));
assert.match(read('lesson-kit-page.js'),/location.href = target \+ location.hash/);
assert.match(read('lesson-kit-page.js'),/Kit.decode\(h.slice\(5\), CATALOG, DATA\)/);
console.log('PASS: bilingual routes, same field IDs, shared chrome and local-only policy');
