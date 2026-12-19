import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import crypto from "node:crypto";
const html=fs.readFileSync(new URL("../elegxos-aporritou.html",import.meta.url),"utf8");
const script=html.match(/<script>([\s\S]*?)<\/script>/)?.[1];
assert.ok(script,"self-contained script");
const digest=crypto.createHash("sha256").update(script).digest("base64");
assert.ok(html.includes("script-src 'sha256-"+digest+"'"));
for(const directive of ["default-src","connect-src","form-action","object-src","frame-src","worker-src"])assert.ok(html.includes(directive+" 'none'"));
assert.doesNotMatch(html,/<script[^>]+src=|<iframe|<form\b|<link[^>]+rel=["']stylesheet|<img\b|<input[^>]+name=/i);
assert.doesNotMatch(script,/\b(?:fetch|XMLHttpRequest|sendBeacon|WebSocket|EventSource|localStorage|sessionStorage|indexedDB|document\.cookie)\b/);
assert.match(html,/spellcheck="false" autocomplete="off"/);
const ctx={module:{exports:{}}};vm.createContext(ctx);vm.runInContext(script,ctx);
const {analyze,MAX}=ctx.module.exports;
const cases=[
 ["Email: student@example.invalid",["student@example.invalid"],"email"],
 ["Email: μαθητής@παράδειγμα.gr",["μαθητής@παράδειγμα.gr"],"email"],
 ["Τηλέφωνο: 690 000 0000",["690 000 0000"],"phone"],
 ["Phone: +30 210-000-0000",["+30 210-000-0000"],"phone"],
 ["ΑΜΚΑ: 00000000000",["00000000000"],"id"],
 ["ΑΦΜ: 000000000",["000000000"],"id"],
 ["IBAN GR00 0000 0000 0000 0000 0000 000",["GR00 0000 0000 0000 0000 0000 000"],"iban"],
 ["Ονοματεπώνυμο: Δοκιμαστικός Μαθητής",["Δοκιμαστικός Μαθητής"],"name"],
 ["Name: Example Person",["Example Person"],"name"],
 ["Διεύθυνση: Φανταστική 1",["Φανταστική 1"],"address"],
 ["School: Fictional school",["Fictional school"],"school"],
 ["DOB: 01/01/2000",["01/01/2000"],"birth"],
 ["Password: example-only-no-real-secret",["example-only-no-real-secret"],"secret"],
 ["Name: Example Person student@example.invalid",["Example Person","student@example.invalid"],"name"],
 ["School: example@example.invalid; Name: Example",["example@example.invalid","Example"],"school"]
];
for(const lang of ["el","en"])for(const [input,hidden,key] of cases){
 const a=analyze(input,lang);assert.ok(a.total>0,input);assert.ok(a.counts[key],input+" "+key);
 for(const x of hidden)assert.ok(!a.text.includes(x),"unredacted "+x);
}
assert.equal(analyze("2 + 5 = 7").text,"2 + 5 = 7");
assert.equal(analyze("2 + 5 = 7").total,0);
assert.equal(analyze("Name: Example\nExplain fractions.").text.split("\n")[1],"Explain fractions.");
assert.equal(analyze("<script>alert(1)</script>").text,"<script>alert(1)</script>","literal user text, never rendered as HTML");
assert.throws(()=>analyze("a".repeat(MAX+1)),/limit/);
assert.equal(analyze("a".repeat(MAX)).total,0);
const multi=analyze("Email: a@example.invalid\nPhone: 6900000000\nDOB: 01/01/2000");
assert.equal(multi.total,3);
assert.doesNotMatch(multi.text,/a@example\.invalid|6900000000|01\/01\/2000/);
console.log("Privacy checker: "+(cases.length*2)+" bilingual fixtures, CSP hash, no network APIs, multiple/overlap/limit cases passed.");
const manifest=JSON.parse(fs.readFileSync(new URL("../scripts/public-site-manifest.json",import.meta.url),"utf8"));
assert.ok(manifest.publicFiles.includes("elegxos-aporritou.html"));
const builder=fs.readFileSync(new URL("../scripts/build-public-site.mjs",import.meta.url),"utf8");
assert.match(builder,/special-education-preview\|elegxos-aporritou/);
for(const page of ["asfales-ai-gia-paidia.html","school-ai-use.html","study.html"]){
 assert.ok(fs.readFileSync(new URL("../"+page,import.meta.url),"utf8").includes('href="/elegxos-aporritou.html"'),page);
}
const config=JSON.parse(fs.readFileSync(new URL("../vercel.json",import.meta.url),"utf8"));
const route=config.headers.find(x=>x.source==="/elegxos-aporritou.html");
assert.ok(route);
const policy=route.headers.find(x=>x.key==="Content-Security-Policy").value;
assert.equal(policy,html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)"/)[1]+"; frame-ancestors 'none'");

assert.match(html, /<meta property="og:image" content="https:\/\/www\.aitools4kids\.gr\/social-preview-20260926\.png">/);
assert.match(html, /<meta name="twitter:card" content="summary_large_image">/);
const sitemap=fs.readFileSync(new URL("../sitemap.xml",import.meta.url),"utf8");
assert.ok(sitemap.includes("<loc>https://www.aitools4kids.gr/elegxos-aporritou.html</loc>"));
for(const page of ["school-ai-use.html","en/school-ai-use.html"]){
 const school=fs.readFileSync(new URL("../"+page,import.meta.url),"utf8");
 assert.ok(school.includes('href="#schoolToolkit"') && school.includes('id="schoolToolkit"'),page);
 assert.equal((school.match(/class="kit-fields"/g)||[]).length,2,page);
 const section=school.split('id="schoolToolkit"')[1].split("</section>")[0];
 assert.equal((section.match(/<details>/g)||[]).length,3,page);
 assert.doesNotMatch(section,/<(?:form|input|textarea|script)\b/,page);
 assert.ok(section.includes("https://ai-act-service-desk.ec.europa.eu/en/ai-act/article-4"),page);
}
