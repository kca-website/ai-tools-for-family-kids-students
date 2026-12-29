// Copy the pinned, unmodified GPL engine and license for same-origin offline synthesis.
const fs=require("node:fs");
const path=require("node:path");
const root=path.resolve(__dirname,"..");
const src=path.join(root,"node_modules","espeak-ng");
const dest=path.join(root,"assets","vendor","espeak-ng-1.0.2");
fs.mkdirSync(dest,{recursive:true});
for(const f of ["espeak-ng.js","espeak-ng.wasm"])fs.copyFileSync(path.join(src,"dist",f),path.join(dest,f));
fs.copyFileSync(path.join(src,"LICENSE"),path.join(dest,"LICENSE"));
fs.writeFileSync(path.join(dest,"SOURCE.txt"),"eSpeak NG 1.0.2, GPL-3.0-or-later. Unmodified distribution. Source and build instructions: https://github.com/ianmarmour/espeak-ng.js/tree/eec88dbcc1482b1a03a76cf9d2025a0acde8982e ; upstream https://github.com/espeak-ng/espeak-ng . Package https://registry.npmjs.org/espeak-ng/-/espeak-ng-1.0.2.tgz\\n");
