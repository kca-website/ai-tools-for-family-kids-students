/* Shared, optional quality feedback. Never reads free-text inputs or AI output. */
(function(){
'use strict';
if(window.A4KQuality)return;
const endpoint='/api/study-grounding-audit?quality=1';
const labels={home:['Αρχική','Home'],study:['AI Μελέτη','AI Study'],'study-summary':['Περίληψη / εξήγηση','Summary / explanation'],'study-audio':['Άκουσέ το','Audio lesson'],'study-flashcards':['Flashcards','Flashcards'],'study-quiz':['Κουίζ μελέτης','Study quiz'],'study-plan':['Πλάνο μελέτης','Study plan'],'study-pdf':['Μελέτη PDF','Study PDF'],'study-check':['Έλεγχος απάντησης','Answer check'],tutor:['AI Βοήθεια','AI Help'],practice:['Χάρτης Εξάσκησης','Practice map'],tools:['Κατάλογος εργαλείων','Tool directory'],prompts:['Prompt Generator','Prompt Generator'],guide:['Οδηγός','Guide'],teacher:['Εργαλεία εκπαιδευτικών','Teacher tools'],'teacher-worksheet':['Φύλλο εργασίας','Worksheet'],'teacher-assessment':['Έντυπο αξιολόγησης','Assessment'],'teacher-plan':['Σχέδιο μαθήματος','Lesson plan'],'teacher-video':['Εκπαιδευτικό βίντεο','Educational video'],'teacher-material':['Άλλο εκπαιδευτικό υλικό','Other teaching material'],preschool:['Προσχολική εκπαίδευση','Preschool'],'preschool-activity':['Δραστηριότητα','Activity'],'preschool-image':['Δημιουργία εικόνας','Image creation'],'preschool-motion':['Δώσε κίνηση','Animate'],play:['Παιχνίδια','Games'],classroom:['Τάξη','Classroom'],creation:['Δημιουργικές αποστολές','Creative missions'],history:['Ιστορικοί χαρακτήρες','Historical characters'],special:['Ειδική εκπαίδευση','Special education'],'sign-language':['Νοηματική γλώσσα','Sign language'],'higher-education':['ΑΕΙ','Higher education'],curriculum:['Χάρτης ύλης','Curriculum'],literacy:['Γραμματισμός AI','AI literacy'],information:['Περιεχόμενο σελίδας','Page content']};
const groups={study:['study','study-summary','study-audio','study-flashcards','study-quiz','study-plan','study-pdf','study-check'],teacher:['teacher','teacher-worksheet','teacher-assessment','teacher-plan','teacher-video','teacher-material'],preschool:['preschool','preschool-activity','preschool-image','preschool-motion']};
const reasons={technical:['Κάτι δεν λειτουργεί','Something does not work'],incorrect:['Λανθασμένη πληροφορία','Incorrect information'],slow:['Μεγάλη καθυστέρηση','Too slow'],usability:['Δυσκολία στη χρήση','Difficult to use'],accessibility:['Πρόβλημα προσβασιμότητας','Accessibility issue'],idea:['Πρόταση βελτίωσης','Suggestion'],other:['Άλλο','Other']};
const tr=(a,b)=>isEN()?b:a;
function isEN(){return /^en/i.test(document.documentElement.lang)||location.pathname.startsWith('/en/')}
function route(){
 const p=location.pathname.replace(/\/$/,'').replace(/\.html$/,'').replace(/^\/en(?=\/)/,'');
 if(/^\/(?:primary|middle|high)\//.test(p)){const v=p.split('/')[3];return {tutor:'tutor',quiz:'practice',tools:'tools',advanced:'tools',prompts:'prompts',guide:'guide'}[v]||'tools'}
 if(p.startsWith('/tools/'))return 'tools';
 return ({'':'home','/index':'home','/study':'study','/study-quiz':'study-quiz','/teacher-assistant':'teacher','/preschool':'preschool','/play':'play','/play/index':'play','/practice':'practice','/classroom':'classroom','/creation-mission':'creation','/ai-scenarios':'creation','/history-characters':'history','/special-education':'special','/special-education-parent-guide':'special','/sign-language':'sign-language','/higher-education-pilot':'higher-education','/xartis-ylis':'curriculum','/ai-literacy':'literacy','/guide':'guide'})[p]||'information';
}
function selected(id){const e=document.getElementById(id);return e?.tagName==='SELECT'&&e.selectedIndex>=0?e:null}
function context(){
 const p=location.pathname.split('/'),zone=selected('zone')?.value||p[1]||'';
 const grade=selected('grade')?.value||'',subject=selected('subject')?.value||'',topic=selected('topicPick');
 const ua=navigator.userAgent||'';
 return {zone:['primary','middle','high','epal','special','preschool','higher'].includes(zone)?zone:route()==='preschool'?'preschool':'none',grade:/^[a-z0-9_-]{1,8}$/i.test(grade)?grade:'',subject:/^[a-z0-9_-]{1,80}$/i.test(subject)?subject:'',topic:topic&&topic.selectedIndex>0&&topic.selectedIndex<=500?topic.selectedIndex:-1,device:/iPad|Tablet/i.test(ua)?'tablet':/Mobile|Android|iPhone/i.test(ua)?'mobile':ua?'desktop':'unknown',browser:/Edg\//.test(ua)?'edge':/Firefox|FxiOS/.test(ua)?'firefox':/Chrome|CriOS/.test(ua)?'chrome':/Safari/.test(ua)?'safari':'other',lang:isEN()?'en':'el'};
}
async function send(feature,kind,rating,reason,auto=false){
 const r=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...(auto?{}:context()),feature,kind,rating,reason}),credentials:'same-origin',cache:'no-store',keepalive:auto,signal:auto||!AbortSignal.timeout?undefined:AbortSignal.timeout(12000)});
 const body=await r.json().catch(()=>({}));if(!r.ok||body.saved!==true)throw Error('not_saved');
}
const el=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt)e.textContent=txt;return e};
function makePanel(features,small=false){
 const section=el('section','a4k-quality'+(small?' a4k-quality--small':''));section.setAttribute('aria-label',tr('Αξιολόγηση λειτουργίας','Feature feedback'));
 const title=el('p','a4k-quality-title',tr('Πώς ήταν η εμπειρία σου;','How was your experience?'));section.append(title);
 const feature=el('select','a4k-quality-select');feature.setAttribute('aria-label',tr('Λειτουργία','Feature'));
 features.forEach(k=>{const o=el('option','',labels[k][isEN()?1:0]);o.value=k;feature.append(o)});
 if(features.length>1)section.append(feature);
 const row=el('div','a4k-quality-ratings');row.setAttribute('role','group');row.setAttribute('aria-label',tr('Βαθμολογία 1 έως 5','Rating 1 to 5'));section.append(row);
 let score=0,mode='rating',busy=false,done=false;
 const status=el('p','a4k-quality-status');status.setAttribute('role','status');
 const ratings=['😞','🙁','😐','🙂','😃'];
 ratings.forEach((face,i)=>{const b=el('button','a4k-quality-face');b.type='button';b.textContent=face+' '+(i+1);b.setAttribute('aria-label',tr('Βαθμολογία ','Rating ')+(i+1)+'/5');b.setAttribute('aria-pressed','false');b.addEventListener('click',()=>{if(busy||done)return;score=i+1;mode='rating';row.querySelectorAll('button').forEach((x,j)=>x.setAttribute('aria-pressed',String(j===i)));details.hidden=score>3;submit.disabled=false;status.textContent=''});row.append(b)});
 const range=el('p','a4k-quality-range',tr('1 = Δεν με βοήθησε · 5 = Εξαιρετική','1 = Not helpful · 5 = Excellent'));section.append(range);
 const details=el('div','a4k-quality-details');details.hidden=true;
 const reason=el('select','a4k-quality-select');reason.setAttribute('aria-label',tr('Αιτία','Reason'));
 const placeholder=el('option','',tr('Διάλεξε αιτία (προαιρετικά)','Choose a reason (optional)'));placeholder.value='none';reason.append(placeholder);
 Object.entries(reasons).forEach(([k,v])=>{const o=el('option','',v[isEN()?1:0]);o.value=k;reason.append(o)});details.append(reason);
 const adult=el('a','a4k-quality-link',tr('Για ενήλικες: γράψε αναλυτική αναφορά','Adults: write a detailed report'));adult.href='/report-error.html';adult.addEventListener('click',()=>{adult.href='/report-error.html?'+new URLSearchParams({section:labels[feature.value][isEN()?1:0],source:location.origin+location.pathname})});details.append(adult);section.append(details);
 const actions=el('div','a4k-quality-actions');
 const submit=el('button','a4k-quality-send',tr('Αποστολή','Send'));submit.type='button';submit.disabled=true;
 const report=el('button','a4k-quality-report',tr('Αναφορά προβλήματος','Report a problem'));report.type='button';report.addEventListener('click',()=>{if(busy||done)return;mode='report';score=0;row.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed','false'));details.hidden=false;submit.disabled=false;reason.focus()});actions.append(submit,report);section.append(actions,status);
 const note=el('p','a4k-quality-note',tr('Προαιρετικά, χωρίς εγγραφή. Η αξιολόγηση δεν δημοσιεύεται.','Optional, no account. Your rating is not published.'));section.append(note);
 feature.addEventListener('change',()=>{score=0;mode='rating';done=false;details.hidden=true;reason.value='none';submit.disabled=true;report.disabled=false;row.querySelectorAll('button').forEach(b=>{b.disabled=false;b.setAttribute('aria-pressed','false')});status.textContent=''});
 submit.addEventListener('click',async()=>{if(busy||done)return;if(mode==='report'&&reason.value==='none'){status.textContent=tr('Διάλεξε τι συνέβη.','Choose what happened.');reason.focus();return}if(mode==='rating'&&!score)return;busy=true;submit.disabled=true;feature.disabled=true;status.textContent=tr('Αποστολή…','Sending…');try{await send(feature.value,mode,score,details.hidden?'none':reason.value);done=true;status.textContent=tr('Ευχαριστούμε! Η αξιολόγηση καταχωρίστηκε.','Thank you! Your feedback was saved.');row.querySelectorAll('button').forEach(b=>b.disabled=true);report.disabled=true;}catch{status.textContent=tr('Δεν αποθηκεύτηκε. Δοκίμασε ξανά ή χρησιμοποίησε τη φόρμα αναφοράς.','Not saved. Try again or use the report form.');details.hidden=false;submit.disabled=false;}finally{busy=false;feature.disabled=false}});
 return section;
}
let last='',scheduled=false;
function mount(){
 const key=route()+'|'+isEN();
 const main=document.querySelector('main')||document.querySelector('[role=main]');
 const footer=document.querySelector('footer');
 if(!main&&!footer)return;
 if(last!==key){document.querySelectorAll('.a4k-quality').forEach(e=>e.remove());last=key}
 if(!document.getElementById('a4k-quality-page')){
  const p=makePanel(groups[route()]||[route()]);p.id='a4k-quality-page';
  if(main)main.insertAdjacentElement('afterend',p);else footer.insertAdjacentElement('beforebegin',p);
 }
 // Specific result-area feedback; the page-level panel remains visible on failures.
 const targetMap=route()==='study'?{'#audioControls':'study-audio','#answerCheckResults':'study-check'}:route()==='teacher'?{'#videoStudio':'teacher-video'}:route()==='preschool'?{'#creatorResults':'preschool-activity'}:{};
 for(const [selector,feature] of Object.entries(targetMap)){const target=document.querySelector(selector);if(!target||target.hidden||target.classList.contains('hidden')||!target.getClientRects().length)continue;const id='a4k-quality-'+feature;if(!document.getElementById(id)){const p=makePanel([feature],true);p.id=id;target.append(p)}}
}
function schedule(){if(scheduled)return;scheduled=true;setTimeout(()=>{scheduled=false;mount()},120)}
window.A4KQuality={report:()=>document.getElementById('a4k-quality-page')?.scrollIntoView({block:'center'})};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
window.addEventListener('popstate',schedule);new MutationObserver(schedule).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['lang','hidden','class']});
// Only known API failures, not error messages, URLs, payloads, or network traces.
const apiFeatures={'/api/tutor-assistant':'tutor','/api/teacher-assistant':'teacher','/api/preschool-activity':'preschool-activity','/api/preschool-image':'preschool-image','/api/source-summary':'study-summary','/api/check-ai-answer':'study-check','/api/schoolbook-source':'study','/api/primary-ai-review':'study'};
const seen=new Set();
try{new PerformanceObserver(list=>{for(const entry of list.getEntries()){const status=entry.responseStatus;if(status!==429&&!(status>=500&&status<600))continue;let url;try{url=new URL(entry.name)}catch{continue}if(url.origin!==location.origin)continue;const f=apiFeatures[url.pathname];if(!f||seen.has(f)||seen.size>=3)continue;seen.add(f);send(f,'automatic',0,status===429?'http-429':'http-5xx',true).catch(()=>{})}}).observe({type:'resource',buffered:true})}catch{}
})();
