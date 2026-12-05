// Read-only audit of public tool sheet metadata. Do not rewrite review dates.
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const files=fs.readdirSync(path.join(root,'tools')).filter(p=>p.endsWith('.html')&&p!=='index.html').sort();
const results=files.map(file=>{
 const html=fs.readFileSync(path.join(root,'tools',file),'utf8');
 const lines=html.split('\n').filter(l=>/Τελευταίος.*έλεγχος|Έλεγχος επίσημων πηγών|Last (reviewed|checked|review)|Last updated|dateModified/i.test(l)).map(l=>l.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim().slice(0,350));
 return {file:'tools/'+file,canonical:/rel=["']canonical["']/i.test(html),description:/name=["']description["']/i.test(html),reviewEvidence:lines};
});
console.log(JSON.stringify({total:files.length,missingCanonical:results.filter(x=>!x.canonical).map(x=>x.file),missingDescription:results.filter(x=>!x.description).map(x=>x.file),missingReviewEvidence:results.filter(x=>!x.reviewEvidence.length).map(x=>x.file),results},null,2));
