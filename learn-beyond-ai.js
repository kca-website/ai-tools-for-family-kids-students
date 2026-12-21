/* Adaptive, rule-based learning prototype. Local in-memory session only.
 * The engine knows skills and question types, not school subjects.
 * No generated answers, remote requests, local storage, identity, or grades. */
(function(root){
  "use strict";
  const packs=root.LBA_PACKS||(typeof require==="function"?require("./learn-beyond-ai-data.js"):[]);
  const findPack=id=>packs.find(p=>p.id===id);
  function session(pack,mode="learn"){
    if(!pack||!["learn","retest"].includes(mode))throw Error("Invalid session");
    return {pack,phase:mode==="retest"?"retest":"baseline",index:0,order:[],skillIndex:0,practiceIndex:0,support:pack.skills.map(()=>2),streak:pack.skills.map(()=>0),base:[],practice:[],transfer:[],retest:[],hints:0,attempts:0,locked:false,confidence:null,reflection:[]};
  }
  function current(s){
    if(s.phase==="baseline")return s.pack.skills[s.index]?.baseline;
    if(s.phase==="practice")return s.pack.skills[s.order[s.skillIndex]]?.practice[s.practiceIndex];
    if(s.phase==="transfer")return s.pack.skills.flatMap(k=>k.transfer)[s.index];
    if(s.phase==="retest")return s.pack.skills[s.index]?.retest;
    return null;
  }
  function skillOf(s,q){return s.pack.skills.findIndex(k=>k.baseline===q||k.practice.includes(q)||k.transfer.includes(q)||k.retest===q);}
  function numeric(value){
    const t=String(value??"").trim().replace(/\s/g,"").replace(",",".");
    if(!/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(t))return NaN;
    return Number(t);
  }
  function parse(q,value){
    if(value===null||value===undefined||String(value).trim()==="")return NaN;
    if(q.type==="number")return numeric(value);
    if(q.type==="choice"&&/^\d+$/.test(String(value))){const n=Number(value);return n<q.options.length?n:NaN;}
    return NaN;
  }
  function cap(s){return s.phase==="practice"?s.support[s.order[s.skillIndex]]:0;}
  function hint(s){const q=current(s);if(!q||s.locked||s.phase!=="practice"||s.hints>=cap(s))return null;return q.hints[s.hints++];}
  function submit(s,value,skip=false){
    const q=current(s);if(!q||s.locked)return {kind:"locked"};
    const n=skip?null:parse(q,value);
    if(!skip&&!Number.isFinite(n))return {kind:"invalid"};
    s.attempts++;
    const correct=!skip&&Math.abs(n-q.answer)<1e-8;
    if(s.phase==="practice"&&!correct&&!skip&&s.attempts<2)return {kind:"retry"};
    const record={q,skill:skillOf(s,q),answer:n,correct,skip,attempts:s.attempts,hints:s.hints,independent:correct&&s.attempts===1&&s.hints===0};
    const bucket=s.phase==="baseline"?"base":s.phase;
    s[bucket].push(record);
    if(s.phase==="practice"){
      const k=record.skill;
      if(record.independent){s.streak[k]++;s.support[k]=Math.max(0,s.support[k]-1);}
      else{s.streak[k]=0;s.support[k]=Math.min(2,s.support[k]+1);}
    }
    s.locked=true;
    return {kind:"recorded",record};
  }
  function next(s){
    if(!s.locked)return false;
    if(s.phase==="baseline"){
      s.index++;
      if(s.index===s.pack.skills.length){
        s.order=s.base.map(r=>r.skill).sort((a,b)=>Number(s.base[a].correct)-Number(s.base[b].correct));
        s.base.forEach(r=>s.support[r.skill]=r.correct?1:2);
        s.phase="practice";s.skillIndex=0;s.practiceIndex=0;s.index=0;
      }
    }else if(s.phase==="practice"){
      const k=s.order[s.skillIndex];
      if(s.streak[k]>=2||s.practiceIndex+1>=s.pack.skills[k].practice.length){
        s.skillIndex++;s.practiceIndex=0;
        if(s.skillIndex===s.order.length){s.phase="confidence";s.index=0;}
      }else s.practiceIndex++;
    }else if(s.phase==="transfer"){
      s.index++;
      if(s.index===s.pack.skills.flatMap(k=>k.transfer).length)s.phase="reflection";
    }else if(s.phase==="retest"){
      s.index++;
      if(s.index===s.pack.skills.length)s.phase="report";
    }
    s.hints=0;s.attempts=0;s.locked=false;return true;
  }
  function confidence(s,value){if(s.phase!=="confidence"||![null,"low","medium","high"].includes(value))return false;s.confidence=value;s.phase="transfer";return true;}
  function reflect(s,checks){if(s.phase!=="reflection")return false;s.reflection=s.pack.checks.map((_,i)=>Boolean(checks[i]));s.phase="report";return true;}
  const score=rows=>({correct:rows.filter(r=>r.correct).length,total:rows.length});
  const api={packs,findPack,session,current,skillOf,numeric,parse,cap,hint,submit,next,confidence,reflect,score};
  if(typeof module!=="undefined"&&module.exports)module.exports=api;
  if(!root.document)return;
  root.LBA_ENGINE=api;
  const doc=root.document;
  const mount=doc.getElementById("lba-app");
  if(!mount)return;
  const EN=doc.documentElement.lang==="en",L=EN?"en":"el",t=(el,en)=>EN?en:el,tr=b=>b?.[L]||"";
  const escape=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const e=escape;
  const baseURL=EN?"/en/learn-beyond-ai.html":"/learn-beyond-ai.html";
  const kitURL=EN?"/en/lesson-kit.html":"/tsanta.html";
  const params=new URLSearchParams(location.search);
  let picked=findPack(params.get("lesson"))?.id||null;
  // Only documented IDs become links, and responses never enter a URL.
  let mode=params.get("mode")==="retest"?"retest":"learn",state=null;
  const stages=[["baseline",t("Διάγνωση","Check-in")],["practice",t("Εξάσκηση","Practice")],["transfer",t("Μόνος μου","On my own")],["reflection",t("Αναστοχασμός","Reflect")],["report",t("Αναφορά","Report")]];
  const label={baseline:t("Πρώτη προσπάθεια","First attempt"),practice:t("Εξάσκηση με σταδιακή βοήθεια","Practice with fading support"),transfer:t("Δοκιμή σε νέα προβλήματα","Try new problems"),retest:t("Δοκιμή επανάληψης","Review check")};
  const goTop=()=>{mount.scrollIntoView?.({block:"start"});};
  function showInt(){
    state=null;
    mount.innerHTML=`
      <section class="lba-hero">
        <div><p class="lba-kicker">${t("Πιλοτική διαδρομή · Γυμνάσιο","Pilot route · middle school")}</p>
          <h2>${t("Στόχος: να μπορείς μόνος σου.","The goal: do it on your own.")}</h2>
          <p>${t("Ξεκίνα χωρίς βοήθεια. Δοκίμασε με υποδείξεις όταν κολλήσεις και στο τέλος λύσε νέα προβλήματα χωρίς βοήθεια.","Start without help. Use hints when you get stuck, then solve new problems independently.")}</p>
          <div class="lba-flow"><span>${t("Διάγνωση","Check-in")}</span><b aria-hidden="true">→</b><span>${t("Βοήθεια που μειώνεται","Fading help")}</span><b aria-hidden="true">→</b><span>${t("Αυτονομία","Independence")}</span></div>
        </div><aside class="lba-hero-aside"><strong>${t("Χωρίς επιτήρηση. Χωρίς βαθμό.","No surveillance. No grades.")}</strong><p>${t("Τα λάθη είναι πληροφορία. Τα δεδομένα μένουν μόνο στη μνήμη αυτής της σελίδας. Δεν υπάρχει ζωντανό μοντέλο ΤΝ.","Mistakes are information. Your answers remain only in this page's memory. There is no live AI model.")}</p><small>${t("Δεν ζητάμε όνομα, σχολείο, λογαριασμό ή προσωπικά στοιχεία.","We ask for no name, school, account or personal details.")}</small></aside>
      </section>
      <section class="lba-select" aria-labelledby="lba-choose"><h2 id="lba-choose">${t("Επίλεξε μάθημα","Choose a subject")}</h2>
      <p class="lba-muted">${t("Τέσσερις αρχικές ενότητες, όχι πλήρης κάλυψη της σχολικής ύλης. Περίπου 8–15 λεπτά.","Four starter units, not complete curriculum coverage. About 8–15 minutes.")}</p>
      <div class="lba-pack-grid">${packs.map(p=>`<button class="lba-pack" type="button" data-lesson="${p.id}" aria-pressed="${picked===p.id}"><span class="lba-pack-mark" aria-hidden="true">${({math:"%",physics:"v",history:"Ι",language:"Α"})[p.id]}</span><span><strong>${e(tr(p.title))}</strong><small>${e(tr(p.desc))}</small></span><span class="lba-pack-check" aria-hidden="true">${picked===p.id?"✓":""}</span></button>`).join("")}</div>
      <div class="lba-start-row"><button type="button" class="lba-primary" id="lba-start" ${picked?"":"disabled"}>${mode==="retest"?t("Ξεκίνα την επανάληψη","Start the review check"):t("Ξεκίνα τη διαδρομή","Start the route")} →</button><button type="button" class="lba-secondary" id="lba-mode">${mode==="retest"?t("Επιστροφή στην πλήρη διαδρομή","Return to full route"):t("Έχω μελετήσει ήδη – σύντομη επανάληψη","I've studied already – short review")}</button></div>
      <p class="lba-muted" ${picked?"":"hidden"}><a href="${baseURL}?lesson=${picked||""}${mode==="retest"?"&amp;mode=retest":""}">${t("Σύνδεσμος επιλεγμένου μαθήματος για κοινοποίηση","Share link for the selected subject")}</a> · ${t("Αντιγράφεται μόνο η ενότητα, όχι απαντήσεις.","The link contains only the unit, not answers.")}</p>
      <p class="lba-muted">${mode==="retest"?t("Δύο διαφορετικές ερωτήσεις χωρίς βοήθεια. Καλύτερα αφού περάσουν 48 ώρες. Δεν ελέγχουμε αν πράγματι πέρασε αυτός ο χρόνος.","Two different unaided questions. Ideally after 48 hours; we do not verify elapsed time."):t("Αν είσαι μικρότερος, κάνε τη δραστηριότητα με έναν ενήλικα.","If you are younger, do this activity with an adult.")}</p></section>
      <section class="lba-info"><h2>${t("Για γονείς και εκπαιδευτικούς","For parents and educators")}</h2><p>${t("Προτείνετε μία διαδρομή χωρίς εξωτερική βοήθεια στην αρχή και στο τέλος. Η εφαρμογή δεν ελέγχει τι συμβαίνει έξω από τη σελίδα, δεν αποδεικνύει ότι δεν υπήρξε αντιγραφή και δεν υπολογίζει βαθμό ή πιθανότητα επιτυχίας εξετάσεων.","Suggest a route without outside assistance at the beginning and end. The tool cannot see what happens outside the page, does not prove that cheating did not occur, and does not calculate a grade or exam success probability.")}</p><p><a href="${kitURL}">${t("Τσάντα Μαθήματος","Lesson Kit")}</a> · <a href="/practice.html">${t("Χάρτης Εξάσκησης","Practice Map")}</a> · <a href="/xartis-ylis.html">${t("Χάρτης Ύλης","Curriculum Map")}</a></p></section>
    `;
    mount.querySelectorAll("[data-lesson]").forEach(b=>b.onclick=()=>{picked=b.dataset.lesson;showInt();mount.querySelector('[data-lesson="'+picked+'"]')?.focus();});
    mount.querySelector("#lba-mode").onclick=()=>{mode=mode==="learn"?"retest":"learn";showInt();mount.querySelector("#lba-mode")?.focus();};
    mount.querySelector("#lba-start").onclick=()=>{const p=findPack(picked);if(!p)return;state=session(p,mode);render(true);};
  }
  function steps(){
    if(state.phase==="retest"||(!state.base.length&&state.phase==="report"))return "";
    const phase=state.phase==="confidence"?"transfer":state.phase;
    const pos=stages.findIndex(x=>x[0]===phase);
    return `<nav class="lba-steps" aria-label="${t("Στάδια της διαδρομής","Route stages")}">${stages.map(([id,n],i)=>`<span class="${i===pos?"current":i<pos?"done":""}" ${i===pos?'aria-current="step"':""}>${e(n)}</span>`).join("")}</nav>`;
  }
  function shell(content){
    mount.innerHTML=`<div class="lba-session-top"><strong>${e(tr(state.pack.title))}</strong><button type="button" class="lba-text" id="lba-exit">${t("Έξοδος από τη διαδρομή","Leave route")}</button></div>${steps()}${content}`;
    mount.querySelector("#lba-exit").onclick=()=>{if(state.phase==="report"||root.confirm(t("Να τερματίσεις τη διαδρομή; Οι απαντήσεις δεν αποθηκεύονται.","Leave this route? Answers are not saved."))){showInt();goTop();}};
  }
  function qCount(){
    let s=state;if(s.phase==="baseline"||s.phase==="retest")return [s.index+1,s.pack.skills.length];
    if(s.phase==="transfer")return [s.index+1,s.pack.skills.flatMap(x=>x.transfer).length];
    return [s.practiceIndex+1,s.pack.skills[s.order[s.skillIndex]].practice.length];
  }
  function question(){
    const s=state,q=current(s),prac=s.phase==="practice",k=skillOf(s,q),[num,total]=qCount(),max=cap(s);
    const questionNumber=prac?t(`Δεξιότητα ${s.skillIndex+1}/${s.order.length} · Άσκηση ${num}/${total}`,`Skill ${s.skillIndex+1}/${s.order.length} · Exercise ${num}/${total}`):t(`Ερώτηση ${num}/${total}`,`Question ${num}/${total}`);
    const allowed=prac&&max>0;
    const input=q.type==="number"?`<label class="lba-label" for="lba-answer">${t("Η απάντησή σου","Your answer")}</label><div class="lba-input"><input id="lba-answer" type="text" inputmode="decimal" autocomplete="off" maxlength="24" placeholder="${t("Γράψε αριθμό","Enter a number")}"><span>${e(tr(q.unit))}</span></div>`:
      `<fieldset class="lba-choices"><legend>${t("Επίλεξε μία απάντηση","Choose one answer")}</legend>${q.options.map((o,i)=>`<label class="lba-option"><input type="radio" name="lba-choice" value="${i}"><span>${e(tr(o))}</span></label>`).join("")}</fieldset>`;
    shell(`<div class="lba-work"><section class="lba-panel"><p class="lba-kicker">${e(questionNumber)}</p><h2 tabindex="-1" id="lba-stage">${e(label[s.phase])}</h2><p class="lba-problem">${e(tr(q.prompt))}</p>
      <form id="lba-form" novalidate>${input}<div class="lba-actions"><button type="submit" class="lba-primary" id="lba-submit">${prac?t("Έλεγχος","Check"):t("Καταχώριση","Submit")}</button><button type="button" class="lba-secondary" id="lba-skip">${t("Δεν ξέρω ακόμη","I don't know yet")}</button></div></form>
      <div class="lba-actions"><button type="button" class="lba-text" id="lba-hint" ${allowed?"":"hidden"}>${t("Χρειάζομαι υπόδειξη","I need a hint")}</button></div><div class="lba-hint" id="lba-hintbox" hidden role="status"></div><div class="lba-feedback" id="lba-feedback" hidden role="status" aria-live="polite"></div><button type="button" class="lba-primary" id="lba-next" hidden>${t("Συνέχεια","Continue")} →</button></section>
      <aside class="lba-panel lba-work-aside"><p class="lba-kicker">${t("Δεξιότητα","Skill")}</p><h3>${e(tr(s.pack.skills[k].title))}</h3><div class="lba-meter" aria-hidden="true"><span style="width:${((num-1)/total)*100}%"></span></div><hr><h3>${prac?t("Διαθέσιμη βοήθεια","Available help"):t("Χωρίς βοήθεια","No hints")}</h3><p id="lba-support">${prac?t(`${max} υποδείξεις σε αυτή την άσκηση.`,`${max} hints for this exercise.`):t("Δοκίμασε με ό,τι γνωρίζεις. Οι λύσεις εμφανίζονται μετά τη δοκιμή.","Try with what you know. Solutions appear after this check.")}</p><p class="lba-muted">${prac?t("Η βοήθεια μειώνεται μετά από ανεξάρτητη επιτυχία και επιστρέφει αν τη χρειαστείς.","Support fades after independent success and returns if you need it."):t("Μη χρησιμοποιήσεις εξωτερική βοήθεια, για να δεις τι μπορείς να κάνεις μόνος σου.","Avoid outside help to see what you can do on your own.")}</p></aside></div>`);
    const get=id=>mount.querySelector("#"+id);
    function feedback(msg,style){const el=get("lba-feedback");el.hidden=false;el.className="lba-feedback "+style;el.textContent=msg;}
    get("lba-hint").onclick=()=>{const h=hint(s);if(!h)return;const box=get("lba-hintbox");box.hidden=false;const p=doc.createElement("p");p.textContent=t("Υπόδειξη ","Hint ")+s.hints+": "+tr(h);box.appendChild(p);get("lba-support").textContent=t(`Απομένουν ${max-s.hints} υποδείξεις.`,`${max-s.hints} hints remaining.`);get("lba-hint").disabled=s.hints>=max;};
    function record(skip){
      const value=q.type==="number"?get("lba-answer").value:mount.querySelector('input[name="lba-choice"]:checked')?.value;
      const r=submit(s,value,skip);
      if(r.kind==="invalid"){feedback(t("Δώσε μια έγκυρη απάντηση ή επίλεξε «Δεν ξέρω ακόμη».","Enter a valid answer or select 'I don't know yet'."),"retry");return;}
      if(r.kind==="retry"){feedback(t("Όχι ακόμη. Προσπάθησε ξανά ή ζήτησε υπόδειξη αν υπάρχει.","Not yet. Try again or request a hint if available."),"retry");return;}
      if(r.kind!=="recorded")return;
      mount.querySelectorAll("#lba-form input,#lba-form button,#lba-hint").forEach(el=>el.disabled=true);
      if(prac){const prefix=r.record.correct?t("Σωστά! ","Correct! "):t("Ας δούμε τον τρόπο. ","Let's look at the reasoning. ");feedback(prefix+tr(q.solution),r.record.correct?"ok":"neutral");}
      else feedback(t("Η απάντηση καταχωρίστηκε. Θα δεις τη λύση στην αναφορά.","Answer recorded. The solution appears in your report."),"neutral");
      get("lba-next").hidden=false;get("lba-next").focus();
    }
    get("lba-form").onsubmit=event=>{event.preventDefault();record(false);};
    get("lba-skip").onclick=()=>record(true);
    get("lba-next").onclick=()=>{next(s);render(true);};
  }
  function confidenceView(){
    shell(`<section class="lba-panel lba-single"><p class="lba-kicker">${t("Πριν την αυτόνομη δοκιμή","Before the independent check")}</p><h2 tabindex="-1" id="lba-stage">${t("Πόσο έτοιμος αισθάνεσαι;","How ready do you feel?")}</h2><p>${t("Δεν υπάρχει σωστή απάντηση. Η επιλογή σου δεν επηρεάζει τις ερωτήσεις.","There is no right answer. Your choice does not affect the questions.")}</p><div class="lba-confidence">${[["low",t("Χρειάζομαι ακόμη εξάσκηση","I still need practice")],["medium",t("Νιώθω αρκετά έτοιμος","I feel fairly ready")],["high",t("Νιώθω πολύ έτοιμος","I feel very ready")]].map(([v,n])=>`<button type="button" class="lba-secondary" data-confidence="${v}">${e(n)}</button>`).join("")}<button type="button" class="lba-text" data-confidence="skip">${t("Παράλειψη","Skip")}</button></div></section>`);
    mount.querySelectorAll("[data-confidence]").forEach(b=>b.onclick=()=>{confidence(state,b.dataset.confidence==="skip"?null:b.dataset.confidence);render(true);});
  }
  function reflectionView(){
    shell(`<section class="lba-panel lba-single"><p class="lba-kicker">${t("Εξήγησέ το με δικά σου λόγια","Explain it in your own words")}</p><h2 tabindex="-1" id="lba-stage">${t("Μπορείς να το διδάξεις;","Could you teach it?")}</h2><p class="lba-problem">${e(tr(state.pack.reflection))}</p><p>${t("Μίλησε δυνατά, γράψε σε χαρτί ή εξήγησέ το σε έναν ενήλικα. Σημείωσε μόνο όσα θεωρείς ότι κατάφερες. Η εφαρμογή δεν ακούει ή βαθμολογεί την εξήγησή σου.","Say it aloud, write it on paper or explain it to an adult. Tick only what you think you achieved. The tool does not listen to or grade your explanation.")}</p><fieldset class="lba-choices"><legend>${t("Αυτοέλεγχος, προαιρετικός","Optional self-review")}</legend>${state.pack.checks.map((x,i)=>`<label class="lba-option"><input type="checkbox" value="${i}"><span>${e(tr(x))}</span></label>`).join("")}</fieldset><button type="button" class="lba-primary" id="lba-reflect">${t("Δες την αναφορά","View report")} →</button></section>`);
    mount.querySelector("#lba-reflect").onclick=()=>{reflect(state,[...mount.querySelectorAll('input[type="checkbox"]')].map(b=>b.checked));render(true);};
  }
  function report(){
    const s=state,retest=!s.base.length,base=score(s.base),end=score(retest?s.retest:s.transfer),prac=score(s.practice.filter(r=>r.independent)),hints=s.practice.reduce((a,r)=>a+r.hints,0);
    const confidenceLabels={low:t("Χρειάζομαι ακόμη εξάσκηση","I still need practice"),medium:t("Νιώθω αρκετά έτοιμος","I feel fairly ready"),high:t("Νιώθω πολύ έτοιμος","I feel very ready")};
    const metrics=(n,a,b,cap)=>`<div class="lba-stat"><span>${e(n)}</span><strong>${a}/${b}</strong><small>${e(cap)}</small></div>`;
    const records=[...s.base,...s.practice,...s.transfer,...s.retest];
    const answerText=r=>r.skip?t("Δεν απάντησες","Not answered"):r.q.type==="choice"?tr(r.q.options[r.answer]):String(r.answer)+" "+tr(r.q.unit);
    const correctText=q=>q.type==="choice"?tr(q.options[q.answer]):String(q.answer)+" "+tr(q.unit);
    const routeURL=baseURL+"?lesson="+s.pack.id,reviewURL=routeURL+"&mode=retest";
    shell(`<section class="lba-panel"><p class="lba-kicker">${t("Η δική σου προσπάθεια","Your own effort")}</p><h2 tabindex="-1" id="lba-stage">${retest?t("Αναφορά επανάληψης","Review report"):t("Τι κατάφερες χωρίς βοήθεια;","What could you do without help?")}</h2>
      <p>${t("Οι απαντήσεις δείχνουν ποια σημεία μπορείς να εξασκήσεις στη συνέχεια. Δεν αποτελούν σχολικό βαθμό ή διάγνωση.","Answers suggest what to practise next. They are not a school grade or diagnosis.")}</p>
      <div class="lba-stats">${retest?"":metrics(t("Αρχική προσπάθεια","Initial check"),base.correct,base.total,t("Χωρίς υποδείξεις","Without hints"))}${metrics(retest?t("Επανάληψη","Review check"):t("Νέα προβλήματα","New problems"),end.correct,end.total,t("Χωρίς υποδείξεις","Without hints"))}${retest?"":metrics(t("Αυτόνομη εξάσκηση","Independent practice"),prac.correct,s.practice.length,t(`${hints} υποδείξεις συνολικά στην εξάσκηση`,`${hints} total practice hints`))}</div>
      <h3>${t("Ανά δεξιότητα","By skill")}</h3><div class="lba-skills">${s.pack.skills.map((k,i)=>{const a=score(s.base.filter(r=>r.skill===i)),b=score((retest?s.retest:s.transfer).filter(r=>r.skill===i));return `<div class="lba-skill"><strong>${e(tr(k.title))}</strong><div>${retest?"":`<span>${t("Αρχικά","Initial")}: ${a.correct}/${a.total}</span>`}<span>${t("Τελική δοκιμή","Final check")}: ${b.correct}/${b.total}</span></div><p>${b.correct===b.total?t("Δοκίμασε διαφορετικά παραδείγματα σε άλλη ημέρα.","Try different examples on another day."):t("Επανάλαβε την έννοια και λύσε ξανά παρόμοια προβλήματα.","Review the concept and solve similar problems again.")}</p></div>`;}).join("")}</div>
      ${retest?"":`<div class="lba-reflection-report"><h3>${t("Αυτοπεποίθηση και αυτοέλεγχος","Confidence and self-review")}</h3><p>${t("Πριν τη δοκιμή δήλωσες: ","Before the check you said: ")}${e(confidenceLabels[s.confidence]||t("Καμία επιλογή","No response"))}. ${t("Στην αυτόνομη δοκιμή έλυσες ","In the independent check you solved ")}${end.correct}/${end.total}. ${t("Αυτά είναι διαφορετικά στοιχεία, όχι διάγνωση άγχους ή αυτοπεποίθησης.","These are separate observations, not a diagnosis of anxiety or confidence.")}</p><p>${t("Σημείωσες στον αυτοέλεγχο ","You ticked ")}${s.reflection.filter(Boolean).length}/${s.pack.checks.length} ${t("σημεία. Πρόκειται για δική σου εκτίμηση, όχι αυτόματη αξιολόγηση της εξήγησης.","criteria. This is your own report, not automated grading of your explanation.")}</p></div>`}
      <details class="lba-details"><summary>${t("Δες τις απαντήσεις και την αιτιολόγηση","See answers and explanations")}</summary><ol>${records.map(r=>`<li><strong>${e(tr(r.q.prompt))}</strong><p>${t("Η απάντησή σου: ","Your answer: ")}${e(answerText(r))}<br>${t("Σωστή απάντηση: ","Correct answer: ")}${e(correctText(r.q))}</p><p>${e(tr(r.q.solution))}</p></li>`).join("")}</ol></details>
      <div class="lba-info"><h3>${t("Επόμενο βήμα","Next step")}</h3><p>${t("Άνοιξε την ξεχωριστή επανάληψη ιδανικά μετά από 48 ώρες. Περιλαμβάνει νέες ερωτήσεις. Η εφαρμογή δεν αποθηκεύει αποτελέσματα ούτε επιβεβαιώνει το χρονικό διάστημα· μπορείς να κρατήσεις μόνος σου μια εκτύπωση.","Open the separate review ideally after 48 hours. It uses new questions. The tool stores no results and does not verify time elapsed; you can keep a printout yourself.")}</p><div class="lba-actions"><a class="lba-secondary" href="${e(reviewURL)}">${t("Σύντομη επανάληψη","Short review")}</a><a class="lba-secondary" href="${e(routeURL)}">${t("Σύνδεσμος μαθήματος για εκπαιδευτικό","Lesson link for educators")}</a></div></div>
      <p class="lba-muted">${t("Μικρό δείγμα, διαφορετικά ερωτήματα. Δεν μετράμε αιτιώδη βελτίωση, πραγματική αντιγραφή, διαρκή συγκράτηση ή χρήση εξωτερικών βοηθημάτων.","Small sample, different questions. We do not measure causal improvement, actual cheating, long-term retention or use of external assistance.")}</p>
      <div class="lba-actions"><button type="button" class="lba-primary" id="lba-new">${t("Άλλο μάθημα","Another subject")}</button><button type="button" class="lba-secondary" id="lba-print">${t("Εκτύπωση αναφοράς","Print report")}</button></div></section>`);
    mount.querySelector("#lba-new").onclick=()=>{picked=null;mode="learn";showInt();goTop();};
    mount.querySelector("#lba-print").onclick=()=>root.print();
  }
  function render(focus){
    if(!state)return showInt();
    if(state.phase==="confidence")confidenceView();
    else if(state.phase==="reflection")reflectionView();
    else if(state.phase==="report")report();
    else question();
    if(focus){goTop();mount.querySelector("#lba-stage")?.focus({preventScroll:true});}
  }
  showInt();
})(typeof globalThis!=="undefined"?globalThis:this);
