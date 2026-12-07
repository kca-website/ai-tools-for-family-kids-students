// Read-only catalogue inventory and public link probe. No credentials or paid services.
// A reachable link does not establish accuracy, privacy, safety or accessibility.
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const root=fileURLToPath(new URL('../',import.meta.url));
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const noop=()=>{};
const context=vm.createContext({console,requestAnimationFrame:noop,setTimeout:noop,location:{pathname:'/'},document:{readyState:'loading',querySelectorAll:()=>[],querySelector:()=>null,addEventListener:noop,getElementById:()=>null,documentElement:{lang:'el'}}});
context.window=context;context.addEventListener=noop;
for(const f of ['data.js','accessibility-data.js','greek-support-data.js','september-2026-tool-audit.js','learning-paths-data.js']) vm.runInContext(read(f),context,{filename:f});
vm.runInContext('this.registry=TOOLS;this.a11y=ACCESSIBILITY_INFO;this.paths=LEARNING_PATHS;this.cataloguePaths=PATHS;',context);
const T=context.registry,A=context.a11y,G=context.GREEK_SUPPORT_INFO||{},L=context.paths;
const manifest=new Set(JSON.parse(read('scripts/public-site-manifest.json')).publicFiles);
const doc=read('docs/catalogue-review-2026-12-07.md');
const historical=new Map(doc.split('\n').filter(l=>/^\| [a-z0-9-]+ \|/.test(l)).map(l=>{const cells=l.slice(2,-2).split(' | ');return [cells[0],{previousReview:cells[1],previousScope:cells[4],sources:[...l.matchAll(/\]\((https?:\/\/[^)]+)\)/g)].map(m=>m[1])}]}));
const failures=[],warnings=[],rows=[];
const absPublic='https://www.aitools4kids.gr';
const strict=process.argv.includes('--strict');
const network=process.argv.includes('--network');
const knownIds=new Set(Object.keys(T));
const refs=new Map();
for(const [id,steps] of Object.entries(L))for(const step of steps){if(!step.toolId)continue;if(!knownIds.has(step.toolId))failures.push('Unresolved learning path '+id+': '+step.toolId);const rr=refs.get(step.toolId)||[];rr.push(id);refs.set(step.toolId,rr);if(T[step.toolId]?.minorRecommendation==='adult_preparation_only')failures.push('Adult-preparation tool in learning path '+id+': '+step.toolId);}
for(const [id,t] of Object.entries(T).sort(([a],[b])=>a.localeCompare(b))){
 const sheet='tools/'+id+'.html'; const hist=historical.get(id);
 const html=fs.existsSync(path.join(root,sheet))?read(sheet):'';
 if(!html||!manifest.has(sheet))failures.push('Missing published sheet: '+id);
 if(!hist)warnings.push('No historical review ledger row: '+id);
 if(!t.shortDescEl||!t.shortDescEn)failures.push('Missing bilingual registry description: '+id);
 const url=typeof t.url==='string'?t.url:'';
 if(!url)failures.push('Missing product URL: '+id);
 const sourceURLs=[...new Set([...(hist?.sources||[]),...(t.sourceRecheck?.sources||[]),...(t.nutritionSources||[]),t.auditSource,A[id]?.sourceUrl,t.independentSafety?.url].filter(u=>typeof u==='string'&&/^https?:\/\//i.test(u)))];
 const age=Number.isFinite(t.minAge)?t.minAge:null;
 const guideAge=Number.isFinite(t.guideMinAge)?t.guideMinAge:null;
 const scoped=t.sourceRecheck?.scope||hist?.previousScope||null;
 const internal=id==='ai-help';
 const row={id,name:t.name,url,sheet,registeredAge:age,guideAge,effectiveGuideAge:age===null&&guideAge===null?null:Math.max(age||0,guideAge||0),ageNote:t.guideAgeNoteEn||t.minAgeNoteEn||t.minAgeNote||null,ageAccess:t.ageAccessEn||null,ageEvidenceStatus:t.ageAccessEn?'contextual access classification; exact terms may remain unconfirmed':age===null&&guideAge===null?'no numeric age in registry':'recorded; provider-vs-guide distinction requires evidence',minorRecommendation:t.minorRecommendation||null,schoolOnly:!!t.schoolOnly,cost:t.nutritionFacts?.costEn||null,costEvidenceStatus:t.nutritionFacts?.costEn?'recorded; verify feature limits':'not recorded in runtime nutrition data',noCostEligible:t.guideNoCostEligible!==false,greek:G[id]?.status||null,greekEvidenceStatus:G[id]?'existing registry classification; feature test not performed':'no Greek classification',accessibility:A[id]?{status:A[id].status,source:A[id].sourceUrl||null,review:A[id].sourceRecheckDate||null}:null,accessibilityEvidenceStatus:A[id]?'existing assessment; not independent runtime WCAG certification':'no assessment row',privacyNote:t.privacyReviewEn||null,privacyEvidenceStatus:t.privacyReviewEn?'provider documentary evidence recorded; not independent privacy audit':internal?'site-owned; separate privacy policy and AI disclosure':/privacy|data restriction|training opt-out|storage|image history/i.test(scoped||'')?'scoped documentation reviewed; not full privacy audit':'fresh privacy review pending',safetyEvidenceStatus:t.independentSafety?'independent assessment recorded; scope specific':'no independent risk assessment in registry',educationalUse:t.shortDescEn,learningPaths:refs.get(id)||[],previousReview:t.lastReviewed||hist?.previousReview||null,scopedReview:t.sourceRecheck?.date||null,scopedEvidence:scoped,sourceURLs,localSheet:{exists:!!html,manifest:manifest.has(sheet),canonical:/rel=["']canonical["']/i.test(html),metadata:/name=["']description["']/i.test(html),bilingualMarkup:/data-lang=["']en["']|lang=["']en["']|\bdata-en=["']/i.test(html),productURLText:!!url&&html.includes(url)},functionalExternalTest:'not performed',fullReview:'not certified'};
 if(!row.localSheet.canonical||!row.localSheet.metadata)warnings.push('Sheet SEO metadata missing: '+id);
 if(!row.localSheet.bilingualMarkup)warnings.push('Sheet lacks explicit English markup: '+id);
 if(!row.localSheet.productURLText)warnings.push('Exact registry URL not found in sheet (may redirect/alternate): '+id);
 rows.push(row);
}
const info='tools/eduai-digital-tutoring.html';if(!manifest.has(info)||!fs.existsSync(path.join(root,info)))failures.push('Missing EduAI informational sheet');
const directory=read('tools/index.html');
const linkedSheets=[...new Set([...directory.matchAll(/['"]([a-z0-9-]+)\.html['"]/g)].map(m=>m[1]))].filter(id=>id!=='index');
for(const id of linkedSheets)if(!fs.existsSync(path.join(root,'tools',id+'.html')))warnings.push('Directory local sheet missing: '+id);
const allSheets=fs.readdirSync(path.join(root,'tools')).filter(p=>p.endsWith('.html')&&p!=='index.html');
const orphanSheets=allSheets.filter(s=>!knownIds.has(s.slice(0,-5))&&s!=='eduai-digital-tutoring.html');
for(const s of orphanSheets)warnings.push('Standalone sheet outside registry: '+s);
const links=new Map();
for(const r of rows)for(const u of [r.url,...r.sourceURLs]){if(!u||!/^https?:\/\//i.test(u)||u.startsWith(absPublic))continue;const ids=links.get(u)||new Set();ids.add(r.id);links.set(u,ids);}
const status=[];
async function probe(url){
 try{let current=url;for(let i=0;i<8;i++){const u=new URL(current);if(!['http:','https:'].includes(u.protocol)||u.username||u.password||/^(localhost|127\.|10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.|\[)/i.test(u.hostname))return {url,status:'blocked-target'};const r=await fetch(current,{method:'GET',redirect:'manual',signal:AbortSignal.timeout(12000),headers:{'User-Agent':'aitools4kids-catalogue-audit/1.0','Accept':'text/html,application/json,*/*;q=0.1'}});const loc=r.headers.get('location');await r.body?.cancel().catch(()=>{});if([301,302,303,307,308].includes(r.status)&&loc){current=new URL(loc,current).href;continue;}return {url,finalURL:current,http:r.status,status:r.ok?'reachable':[401,403,429].includes(r.status)?'access-restricted':[404,410].includes(r.status)?'not-found':'http-error'};}return {url,status:'redirect-limit'};}catch(e){return {url,status:'network-unverified',error:String(e.message||e)};}
}
if(network){const jobs=[...links.keys()];let n=0;await Promise.all(Array.from({length:8},async()=>{while(n<jobs.length){const u=jobs[n++];const x=await probe(u);status.push({...x,toolIds:[...links.get(u)]});}}));status.sort((a,b)=>a.url.localeCompare(b.url));}
const summary={registry:rows.length,publicSheets:allSheets.length,directoryLiteralLinks:linkedSheets.length,greekRecords:rows.filter(r=>r.greek!==null).length,greekClassified:rows.filter(r=>r.greek&&r.greek!=='unknown').length,accessibilityRecords:rows.filter(r=>r.accessibility!==null).length,explicitCostRecords:rows.filter(r=>r.cost!==null).length,missingAgeRecords:rows.filter(r=>r.effectiveGuideAge===null&&!r.ageAccess).length,contextualAgeRecords:rows.filter(r=>r.ageAccess).length,privacyNotes:rows.filter(r=>r.privacyNote).length,independentAssessments:rows.filter(r=>r.safetyEvidenceStatus.startsWith('independent')).length,sourceURLs:links.size,networkProbed:status.length,networkStatuses:Object.fromEntries([...new Set(status.map(x=>x.status))].map(s=>[s,status.filter(x=>x.status===s).length])),failures:failures.length,warnings:warnings.length,fullAuditCertified:false};
const result={generatedAt:new Date().toISOString(),summary,limitations:['Static registry/sheet inventory is not a full provider audit.','HTTP reachability does not establish functional availability or factual accuracy.','Access-restricted, network and HTTP failures require manual verification; never infer service closure.','No authenticated, paid, child-account or real screen-reader tests were performed.','A catalogue-wide editorial review date requires review of evidence and recorded unknowns; it is not an external provider certification.'],failures,warnings,rows,informational:[{id:'eduai-digital-tutoring',sheet:info,status:'announced; student launch not verified'}],links:status};
const out=path.join(root,'qa','results','catalogue-audit');fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(result,null,2));const escape=s=>String(s??'').replaceAll('|','\\|').replaceAll('\n',' ');
fs.writeFileSync(path.join(out,'report.md'),['# Catalogue evidence inventory',JSON.stringify(summary,null,2),'','| Tool | Age record | Cost record | Greek | Accessibility | Privacy evidence | Scoped evidence |','|---|---|---|---|---|---|---|',...rows.map(r=>'| '+[r.id,r.ageAccess??r.effectiveGuideAge??'unconfirmed',r.cost??'unconfirmed',r.greek??'unconfirmed',r.accessibility?.status??'unconfirmed',r.privacyEvidenceStatus,r.scopedEvidence??'unconfirmed'].map(escape).join(' | ')+' |'),'','## Warnings',...warnings.map(w=>'- '+w),'','## Link results',...status.map(x=>'- '+x.status+' '+(x.http||'')+' '+x.url),'','## Limitations',...result.limitations.map(x=>'- '+x)].join('\n'));
console.log('CATALOGUE_AUDIT '+JSON.stringify(summary));for(const w of warnings)console.log('WARNING '+w);console.log('MISSING_AGE '+JSON.stringify(rows.filter(r=>r.effectiveGuideAge===null&&!r.ageAccess).map(r=>r.id)));console.log('MISSING_COST '+JSON.stringify(rows.filter(r=>r.cost===null).map(r=>r.id)));console.log('GREEK_UNKNOWN '+JSON.stringify(rows.filter(r=>!r.greek||r.greek==='unknown').map(r=>r.id)));console.log('A11Y_MISSING '+JSON.stringify(rows.filter(r=>!r.accessibility).map(r=>r.id)));for(const x of status.filter(x=>x.status!=='reachable'))console.log('LINK '+JSON.stringify(x));for(const f of failures)console.error('FAIL '+f);if(strict)assert.equal(failures.length,0,'Catalogue structural failures');
