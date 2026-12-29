// Build an explicit static-only output without removing server dependencies from the source tree.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import './prepare-local-tts.cjs';
const root=fileURLToPath(new URL('../',import.meta.url));
const manifest=JSON.parse(fs.readFileSync(path.join(root,'scripts','public-site-manifest.json'),'utf8'));
const dest=path.join(root,'dist-public');
const entries=manifest.publicFiles;
const approved=new Set(entries);
if(approved.size!==entries.length)throw Error('Duplicate public asset');
const forbidden=new Set(manifest.serverOnlyRootFiles);
for(const p of entries){
  if(!p||path.isAbsolute(p)||p.split('/').some(x=>!x||x==='..'||x.startsWith('.'))||forbidden.has(p)||/^(api|scripts|tests|qa|benchmark|docs|reports|node_modules)\//.test(p)||/^(?:vercel|package(?:-lock)?)\.json$/.test(p))throw Error('Unsafe public path '+p);
  const st=fs.lstatSync(path.join(root,p));
  if(!st.isFile()||st.isSymbolicLink())throw Error('Public asset is not a regular file '+p);
}
for(const p of ['index.html','404.html','robots.txt','sitemap-index.xml','manifest.webmanifest','service-worker.js','assets/preschool-motion/u2netp.onnx','assets/preschool-motion/ort-wasm-simd-threaded.wasm','en/special-education.html'])if(!approved.has(p))throw Error('Required public asset missing '+p);
// Explicit browser script/style sources must survive packaging. No silent loss of linked assets.
for(const p of entries.filter(x=>x.endsWith('.html'))){
  const html=fs.readFileSync(path.join(root,p),'utf8');
  for(const match of html.matchAll(/<(?:script|link)\b[^>]*?\b(?:src|href)\s*=\s*["'](\/(?!\/)[^"']+\.(?:js|mjs|css)(?:[?#][^"']*)?)["']/gi)){
    const target=match[1].slice(1).split(/[?#]/)[0];
    if(!approved.has(target)&&!target.startsWith('_vercel/'))throw Error(p+' references missing static asset '+target);
  }
}
// Only normalize the site-owned AI Help disclosure in external tool sheets.
// Never alter descriptions of the external products or their own provider policies.
function normalizeToolDisclosure(html) {
  return html
    .replaceAll('Η προαιρετική AI Βοήθεια του aitools4kids είναι ξεχωριστή λειτουργία και χρησιμοποιεί Groq/GPT-OSS 120B ή, αν επιλεγεί, Puter, όπως περιγράφεται στη δική μας Πολιτική Απορρήτου.', 'Η προαιρετική AI Βοήθεια του aitools4kids είναι ξεχωριστή λειτουργία. Δες τη <a href="/ai-transparency.html">Διαφάνεια AI</a> για τους ρυθμισμένους παρόχους και την <a href="/privacy-policy.html">Πολιτική Απορρήτου</a>.')
    .replaceAll('The optional aitools4kids AI Help is a separate feature that uses Groq/GPT-OSS 120B or, if selected, Puter, as described in our Privacy Policy.', 'The optional aitools4kids AI Help is a separate feature. See <a href="/en/ai-transparency.html">AI Transparency</a> for configured providers and our <a href="/en/privacy-policy.html">Privacy Policy</a>.');
}

if(!process.argv.includes('--check')){
  fs.rmSync(dest,{recursive:true,force:true});
  fs.mkdirSync(dest,{recursive:true});
  for(const p of entries){const out=path.join(dest,p);fs.mkdirSync(path.dirname(out),{recursive:true});if(p.endsWith('.html')) {
    let html=fs.readFileSync(path.join(root,p),'utf8');
    if(/^tools\/.*\.html$/.test(p))html=normalizeToolDisclosure(html);
    if(!/(?:^|\/)(?:404|privacy-policy|report-error|quality-center|special-education-preview|elegxos-aporritou|tsanta|lesson-kit|learn-beyond-ai)\.html$/.test(p)){
      html=html.replace(/<\/body\s*>/i,'<link rel="stylesheet" href="/quality-feedback.css"><script defer src="/quality-feedback.js"></script></body>');
    }
    fs.writeFileSync(out,html);
  } else fs.copyFileSync(path.join(root,p),out);}
}
console.log('Public asset manifest: '+entries.length+' explicit files; '+forbidden.size+' server-only root files excluded.');
