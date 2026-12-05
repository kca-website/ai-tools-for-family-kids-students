// Public read-only disclosure; /api/tutor-assistant GET derives from ai-provider-router.js.
(function () {
  'use strict';
  const targets = Array.from(document.querySelectorAll('[data-ai-provider-status]'));
  if (!targets.length) return;
  const labels = { cloudflare: 'Cloudflare Workers AI', groq: 'Groq', gemini: 'Google Gemini' };
  let state = null, failed = false;
  function paint() {
    for (const el of targets) {
      const en = (el.getAttribute('data-status-lang') || document.documentElement.lang || 'el').toLowerCase().startsWith('en');
      const names = state && Array.isArray(state.providers) ? state.providers.filter(p => p && Object.prototype.hasOwnProperty.call(labels,p.name) && typeof p.model === 'string').map(p => labels[p.name] + ' · ' + p.model) : [];
      el.textContent = failed ? (en ? 'Current configuration unavailable.' : 'Η τρέχουσα ρύθμιση δεν είναι διαθέσιμη.') : !state ? (en ? 'Checking configuration…' : 'Έλεγχος ρύθμισης…') : names.length ? names.join(' → ') : (en ? 'No text AI provider configured.' : 'Δεν έχει ρυθμιστεί πάροχος AI κειμένου.');
    }
  }
  paint();
  new MutationObserver(paint).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  let requested = false;
  function load() {
    if(requested) return;
    requested = true;
    fetch('/api/tutor-assistant',{cache:'no-store',credentials:'same-origin'}).then(async r => {if(!r.ok) throw Error('status'); const d=await r.json(); if(!Array.isArray(d.providers)) throw Error('schema'); state=d;paint();}).catch(()=>{failed=true;paint();});
  }
  const disclosures = targets.map(el => el.closest('details'));
  if (disclosures.some(el => !el || el.open)) load();
  for (const el of disclosures.filter(Boolean)) el.addEventListener('toggle',()=>{if(el.open)load();});
})();
