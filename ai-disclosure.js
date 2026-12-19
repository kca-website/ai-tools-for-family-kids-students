// Public, read-only status from the text router.
(function(){
'use strict';
let state=null,failed=false,requested=false;
const labels={cloudflare:'Cloudflare Workers AI',groq:'Groq',gemini:'Google Gemini'};
function targets(){return Array.from(document.querySelectorAll('[data-ai-provider-status]'));}
function paint(){
 for(const el of targets()){
  const en=(el.getAttribute('data-status-lang')||document.documentElement.lang||'el').toLowerCase().startsWith('en');
  const names=state&&Array.isArray(state.providers)?state.providers.filter(p=>p&&Object.prototype.hasOwnProperty.call(labels,p.name)&&typeof p.model==='string').map(p=>labels[p.name]+' · '+p.model):[];
  const value=failed?(en?'Current configuration unavailable.':'Η τρέχουσα ρύθμιση δεν είναι διαθέσιμη.'):!state?(en?'Checking configuration…':'Έλεγχος ρύθμισης…'):names.length?names.join(' → '):(en?'No text AI provider configured.':'Δεν έχει ρυθμιστεί πάροχος AI κειμένου.');
  if(el.textContent!==value)el.textContent=value;
 }
}
async function load(){
 if(requested)return;requested=true;
 const controller=new AbortController();
 const timeout=setTimeout(()=>controller.abort(),8000);
 try{
  const r=await fetch('/api/tutor-assistant',{cache:'no-store',credentials:'same-origin',signal:controller.signal});
  if(!r.ok)throw Error('status');
  const d=await r.json();
  if(!Array.isArray(d.providers))throw Error('schema');
  state=d;
 }catch{failed=true;}
 finally{clearTimeout(timeout);paint();}
}
function refresh(){paint();if(targets().some(el=>!el.closest('details')||el.closest('details').open))load();}
document.addEventListener('toggle',e=>{if(e.target instanceof HTMLDetailsElement&&e.target.open&&e.target.querySelector('[data-ai-provider-status]'))refresh();},true);
new MutationObserver(records=>{if(records.some(r=>r.type==='attributes'||Array.from(r.addedNodes).some(n=>n.nodeType===1&&(n.matches?.('[data-ai-provider-status]')||n.querySelector?.('[data-ai-provider-status]')))))refresh();}).observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['lang']});
refresh();
})();
