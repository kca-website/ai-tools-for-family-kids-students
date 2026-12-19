import assert from "node:assert/strict";
import {createRequire} from "node:module";
import fs from "node:fs";
const require=createRequire(import.meta.url);
const A=require("../family-ai-agreement.js");
let count=0;
for(const lang of ["el","en"])for(const age of ["4-6","7-11","12-14","15-17","18"])for(const need of ["study","creative","research"])for(const access of ["none","adult"])for(const rhythm of ["each","weekly"]){
  const text=A.make({age,need,access,rhythm,lang});
  assert.ok(text && text.length>400);
  assert.match(text,lang==="en"?/age limits/:/όρια ηλικίας/);
  if(age==="4-6")assert.match(text,lang==="en"?/adult operates/:/ενήλικας χειρίζεται/);
  if(need==="study")assert.match(text,lang==="en"?/without AI first/:/χωρίς AI/);
  count++;
}
assert.equal(A.make({age:"",need:"study",access:"none",rhythm:"each"}),null);
assert.equal(A.make({age:"__proto__",need:"study",access:"none",rhythm:"each"}),null);
const source=fs.readFileSync(new URL("../family-ai-agreement.js",import.meta.url),"utf8");
assert.doesNotMatch(source,/fetch\(|localStorage|sessionStorage|document\.cookie|XMLHttpRequest/);
const page=fs.readFileSync(new URL("../ai-gia-goneis.html",import.meta.url),"utf8");
assert.match(page,/id="familyAgreement"/);
assert.match(page,/src="\/family-ai-agreement\.js"/);
console.log("Family agreement: "+count+" local, bilingual combinations passed.");
