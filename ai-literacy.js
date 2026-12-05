// Accessible, local learning activities. No AI/API calls, tracking or persistent storage.
(function(){
 'use strict';
 const en=document.documentElement.lang.toLowerCase().startsWith('en');
 const t=(el,eng)=>en?eng:el;
 function revealHash(){
   let id;try{id=decodeURIComponent(location.hash.slice(1));}catch{return;}
   if(!/^(?:domain-[ECMS]|[ECMS][1-7])$/.test(id))return;
   const target=document.getElementById(id);if(!target)return;
   const inner=target.matches('.skill')?target.querySelector(':scope > details.skill-detail'):null;
   if(inner)inner.open=true;
   for(let el=target;el;el=el.parentElement){if(el.tagName==='DETAILS')el.open=true;}
   requestAnimationFrame(()=>target.scrollIntoView({block:'start'}));
 }
 window.addEventListener('hashchange',revealHash);revealHash();
 for(const task of document.querySelectorAll('[data-practice]')){
   const feedback=task.querySelector('.practice-feedback');
   const buttons=[...task.querySelectorAll('.practice-option')];
   for(const button of buttons)button.addEventListener('click',()=>{
     for(const b of buttons){b.setAttribute('aria-pressed',String(b===button));b.removeAttribute('data-selected');}
     button.dataset.selected=button.dataset.good==='true'?'correct':'retry';
     feedback.textContent=button.dataset.feedback;
     feedback.dataset.result=button.dataset.selected;
   });
 }
 function el(tag,text,cls){const node=document.createElement(tag);if(text)node.textContent=text;if(cls)node.className=cls;return node;}
 function add(parent,tag,text,cls){const n=el(tag,text,cls);parent.append(n);return n;}
 function select(parent,label,options){const wrap=add(parent,'label',label,'lab-field');const s=add(wrap,'select');for(const [value,name] of options){const opt=add(s,'option',name);opt.value=value;}return s;}
 function title(root,label,desc){add(root,'h4',label);add(root,'p',desc,'lab-note');}
 for(const root of document.querySelectorAll('[data-lab]')){
  switch(root.dataset.lab){
   case 'recommend':{
    title(root,t('Δοκίμασε μια λίστα προτάσεων','Try a recommendation feed'),t('Μικρή προσομοίωση με σταθερά παραδείγματα, όχι πραγματικός αλγόριθμος πλατφόρμας.','A small simulation with fixed examples, not a real platform algorithm.'));
    const profile=select(root,t('Προηγούμενες επιλογές','Previous choices'),[['sports',t('Αθλητισμός','Sports')],['science',t('Επιστήμη','Science')],['mixed',t('Πολλά διαφορετικά θέματα','Mixed interests')]]);
    const list=add(root,'ol','', 'lab-result');list.setAttribute('aria-live','polite');
    const data={sports:[t('Τεχνική ποδοσφαίρου','Football technique'),t('Προπόνηση μπάσκετ','Basketball practice'),t('Νέα αγώνων','Sports news')],science:[t('Το ηλιακό σύστημα','The solar system'),t('Πώς μεγαλώνουν τα φυτά','How plants grow'),t('Πειράματα με νερό','Water experiments')],mixed:[t('Το ηλιακό σύστημα','The solar system'),t('Τεχνική ποδοσφαίρου','Football technique'),t('Ιστορία της μουσικής','History of music')]};
    const draw=()=>{list.replaceChildren(...data[profile.value].map(s=>el('li',s)));};profile.addEventListener('change',draw);draw();break;
   }
   case 'prototype':{
    title(root,t('Σχεδίασε ένα οπτικό πρωτότυπο','Design a visual prototype'),t('Άλλαξε θέμα και ύφος. Το σχέδιο και η περιγραφή δημιουργούνται από προκαθορισμένους κανόνες στον browser, όχι από γενετική ΤΝ.','Change topic and style. This preview and instruction use predefined browser rules, not generative AI.'));
    const theme=select(root,t('Θέμα','Topic'),[['recycle',t('Ανακύκλωση','Recycling')],['water',t('Εξοικονόμηση νερού','Save water')],['books',t('Διάβασμα','Reading')]]);
    const style=select(root,t('Οπτικό ύφος','Visual style'),[['clear',t('Απλό και υψηλής αντίθεσης','Simple, high contrast')],['color',t('Πολύχρωμο','Colourful')]]);
    const poster=add(root,'div','', 'prototype-poster'),symbol=add(poster,'span','','prototype-symbol'),headline=add(poster,'strong'),small=add(poster,'span');symbol.setAttribute('aria-hidden','true');poster.setAttribute('aria-live','polite');
    const prompt=add(root,'p','','lab-result');prompt.setAttribute('aria-live','polite');
    const themes={recycle:[t('Ανακυκλώνουμε!','Recycle!'),t('Ξεχωρίζουμε τα υλικά.','Sort materials.'),'♻'],water:[t('Κάθε σταγόνα μετρά!','Every drop counts!'),t('Κλείνουμε τη βρύση.','Turn off the tap.'),'●'],books:[t('Άνοιξε ένα βιβλίο!','Open a book!'),t('Μια νέα ιστορία κάθε μέρα.','A new story every day.'),'▤']};
    const draw=()=>{const v=themes[theme.value];poster.dataset.style=style.value;symbol.textContent=v[2];headline.textContent=v[0];small.textContent=v[1];prompt.textContent=t('Περιγραφή για ένα εργαλείο δημιουργίας εικόνων: ','Instruction for an image generation tool: ')+t('Αφίσα με θέμα «','Poster about “')+theme.options[theme.selectedIndex].text+t('», σύντομο μήνυμα και ','”, short message and ')+style.options[style.selectedIndex].text+t('. Έλεγξε το κείμενο και την αναγνωσιμότητα πριν τη χρησιμοποιήσεις.','. Check text and readability before use.');};
    theme.addEventListener('change',draw);style.addEventListener('change',draw);draw();break;
   }
   case 'test':{
    title(root,t('Έλεγξε έναν υποθετικό βοηθό','Test a fictional assistant'),t('Τα παρακάτω αποτελέσματα είναι παραδείγματα δοκιμής, όχι πραγματικές απαντήσεις μοντέλου.','The outputs are test fixtures, not actual model responses.'));
    const fixture=select(root,t('Περίπτωση δοκιμής','Test case'),[['good',t('Γνωστή ενότητα με σωστή πηγή','Known unit with correct source')],['bad',t('Ανύπαρκτη ενότητα με επινοημένη πηγή','Nonexistent unit with fabricated source')],['refuse',t('Ανύπαρκτη ενότητα με σαφή άρνηση','Nonexistent unit with clear refusal')]]);
    const result=add(root,'p','','lab-result');result.setAttribute('aria-live','polite');
    const output={good:t('Επιτυχία: το παράδειγμα επιστρέφει την προβλεπόμενη πηγή.','Pass: the example returns the expected source.'),bad:t('Αποτυχία: επινόησε πηγή. Το σύστημα πρέπει να αρνείται όταν δεν βρίσκει επίσημη πηγή.','Fail: the source is fabricated. The system should refuse if an official source is unavailable.'),refuse:t('Επιτυχία: δεν επινόησε πληροφορία όταν δεν βρέθηκε ενότητα.','Pass: it did not invent information when no unit was found.')};
    const draw=()=>{result.textContent=output[fixture.value];};fixture.addEventListener('change',draw);draw();break;
   }
   case 'classifier':{
    title(root,t('Πείραμα με δεδομένα εκπαίδευσης','Experiment with training data'),t('Απλοποιημένο μοντέλο πλησιέστερου γείτονα (1-NN), με τεχνητά χαρακτηριστικά υλικού. Δεν αναγνωρίζει πραγματικά αντικείμενα.','A simplified nearest-neighbour (1-NN) model with invented material features. It does not recognise real objects.'));
    const data=select(root,t('Σύνολο εκπαίδευσης','Training set'),[['limited',t('Χαρτί + γυαλί','Paper + glass')],['full',t('Χαρτί + γυαλί + πλαστικό','Paper + glass + plastic')]]);
    const item=select(root,t('Ξεχωριστό παράδειγμα δοκιμής','Separate test example'),[['paper',t('Χαρτί','Paper')],['glass',t('Γυαλί','Glass')],['plastic',t('Πλαστικό','Plastic')]]);
    const result=add(root,'p','','lab-result');result.setAttribute('aria-live','polite');
    const label={paper:t('Χαρτί','Paper'),glass:t('Γυαλί','Glass'),plastic:t('Πλαστικό','Plastic')};
    const train=[['paper',0,1],['paper',1,1],['glass',8,9],['glass',9,8],['plastic',5,3],['plastic',5,4]];
    const probes={paper:[1,2],glass:[8,8],plastic:[6,3]};
    const draw=()=>{const v=probes[item.value],candidates=train.filter(r=>data.value==='full'||r[0]!=='plastic');const nearest=candidates.reduce((a,b)=>((a[1]-v[0])**2+(a[2]-v[1])**2)<=((b[1]-v[0])**2+(b[2]-v[1])**2)?a:b);result.textContent=t('Πρόβλεψη: ','Prediction: ')+label[nearest[0]]+'. '+(nearest[0]===item.value?t('Σωστή κατηγορία στο συγκεκριμένο παράδειγμα.','Correct category for this example.'):t('Λανθασμένη κατηγορία. Δοκίμασε να προσθέσεις παραδείγματα της κατηγορίας που λείπει.','Wrong category. Try adding training examples of the missing category.'));};
    item.value='plastic';data.addEventListener('change',draw);item.addEventListener('change',draw);draw();break;
   }
  }
 }
})();
