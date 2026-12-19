/* A local family discussion aid. No API, tracking, cookies, or stored answers. */
(function(root,factory){
  const api=factory();
  if(typeof module==="object"&&module.exports)module.exports=api;
  if(root){ root.AITOOLSKIDS_FAMILY_AGREEMENT=api; api.mount(root.document); }
})(typeof window!=="undefined"?window:null,function(){
  "use strict";
  const config={
    el:{
      title:"Η δική μας συμφωνία χρήσης AI",intro:"Μια συζήτηση τριών λεπτών για γονέα και παιδί. Διαλέξτε μαζί τις επιλογές και πάρτε ένα πλάνο που μπορείτε να αλλάξετε. Οι απαντήσεις δεν αποθηκεύονται ούτε αποστέλλονται.",
      age:"Ηλικία παιδιού",ages:{"4-6":"4–6 ετών","7-11":"7–11 ετών","12-14":"12–14 ετών","15-17":"15–17 ετών","18":"18 ετών"},
      need:"Για ποιον σκοπό;",needs:{study:"Κατανόηση και σχολική μελέτη",creative:"Δημιουργία ή παιχνίδι",research:"Αναζήτηση πληροφοριών"},
      access:"Λογαριασμός",accesses:{none:"Μόνο βασική χρήση χωρίς λογαριασμό",adult:"Εφόσον χρειάζεται, με έλεγχο από ενήλικα"},
      rhythm:"Πότε θα το συζητάμε;",rhythms:{each:"Μετά από κάθε χρήση",weekly:"Μία φορά την εβδομάδα"},
      make:"Δημιουργία συμφωνίας",copy:"Αντιγραφή συμφωνίας",copied:"Αντιγράφηκε.",copyFail:"Επίλεξε και αντέγραψε το κείμενο χειροκίνητα.",catalog:"Έλεγχος εργαλείων στον κατάλογο",notice:"Πρόταση οικογενειακής συζήτησης, όχι πιστοποίηση ασφάλειας ή νομική συμβουλή. Οι όροι κάθε υπηρεσίας υπερισχύουν· το ηλικιακό όριο δεν παρακάμπτεται με λογαριασμό ενήλικα.",
      common:["Δεν γράφουμε ονόματα, στοιχεία επικοινωνίας, φωτογραφίες, σχολικά έγγραφα ή άλλες προσωπικές πληροφορίες.","Ελέγχουμε από επίσημη πηγή ό,τι έχει σημασία. Η AI μπορεί να κάνει λάθη.","Αν κάτι μας τρομάξει, μας πιέσει ή ζητήσει προσωπικά στοιχεία, σταματάμε και το λέμε σε έναν έμπιστο ενήλικα. Δεν υπάρχει τιμωρία επειδή ζήτησες βοήθεια.","Δεν αγοράζουμε συνδρομές χωρίς ξεχωριστή συζήτηση."],
      ageRules:{"4-6":"Ο ενήλικας χειρίζεται το εργαλείο. Το παιδί συμμετέχει στη δραστηριότητα, όχι σε ανεξάρτητη συνομιλία AI.","7-11":"Ο ενήλικας επιλέγει και χειρίζεται το AI. Το παιδί δοκιμάζει πρώτα μόνο του και στη συνέχεια συζητά μαζί του.","12-14":"Χρησιμοποιούμε μόνο εργαλεία που επιτρέπουν την ηλικία αυτή και με την απαιτούμενη συναίνεση ή επίβλεψη. Για γενικά chatbots ζητάμε πρώτα έλεγχο από ενήλικα.","15-17":"Συμφωνούμε εκ των προτέρων ποια εργαλεία επιτρέπονται. Ανεξάρτητη χρήση μόνο όπου το επιτρέπουν οι όροι, με τακτική συζήτηση και έλεγχο.","18":"Επιλέγουμε εργαλεία με βάση τους όρους, την ιδιωτικότητα και τον σκοπό. Ο έλεγχος και η συζήτηση παραμένουν χρήσιμα."},
      needRules:{study:"Πρώτα προσπαθούμε χωρίς AI. Ζητάμε υπόδειξη, όχι έτοιμη εργασία, και εξηγούμε τη λύση με δικά μας λόγια.",creative:"Δημιουργούμε με δική μας ιδέα, δεν χρησιμοποιούμε προσωπικές φωτογραφίες ή ξένο υλικό χωρίς άδεια και αναφέρουμε τη συμβολή της AI.",research:"Ξεκινάμε με αξιόπιστη πηγή και διασταυρώνουμε πληροφορίες. Δεν εμπιστευόμαστε απαντήσεις χωρίς ελεγμένες πηγές."},
      accessRules:{none:"Επιλέγουμε μόνο βασικές λειτουργίες που δεν ζητούν λογαριασμό. Αυτό δεν σημαίνει αυτόματα ότι ένα εργαλείο είναι κατάλληλο.",adult:"Ο ενήλικας ελέγχει πρώτα όρους, κόστος, ηλικιακά όρια και ρυθμίσεις απορρήτου. Δεν μοιραζόμαστε κωδικούς."},
      rhythmRules:{each:"Μετά από κάθε χρήση συζητάμε: Τι έμαθα; Τι έκανα μόνος μου; Τι με προβλημάτισε;",weekly:"Κάθε εβδομάδα συζητάμε: Τι βοήθησε; Τι δεν βοήθησε; Χρειάζεται να αλλάξουμε έναν κανόνα;"},
      heading:"Η οικογενειακή μας συμφωνία",choose:"Επίλεξε ηλικία",check:"Πριν από οποιαδήποτε χρήση, ελέγχουμε όρια ηλικίας και όρους του συγκεκριμένου εργαλείου."
    },
    en:{
      title:"Our family AI agreement",intro:"A three-minute discussion for parent and child. Choose together and get a plan you can adjust. Your answers are neither stored nor sent.",
      age:"Child's age",ages:{"4-6":"Ages 4–6","7-11":"Ages 7–11","12-14":"Ages 12–14","15-17":"Ages 15–17","18":"Age 18"},
      need:"What is the purpose?",needs:{study:"Understanding and schoolwork",creative:"Creating or playing",research:"Finding information"},
      access:"Account",accesses:{none:"Basic use without an account only",adult:"If needed, subject to adult review"},
      rhythm:"When will we discuss it?",rhythms:{each:"After each use",weekly:"Once a week"},
      make:"Create agreement",copy:"Copy agreement",copied:"Copied.",copyFail:"Select and copy the text manually.",catalog:"Check tools in the catalogue",notice:"A family discussion aid, not a safety certification or legal advice. Each service’s terms apply; an adult account does not override age restrictions.",
      common:["We do not enter names, contact details, photos, school documents or other personal information.","We check important claims against an official source. AI can make mistakes.","If something frightens us, pressures us or asks for personal information, we stop and tell a trusted adult. Asking for help will not be punished.","We do not purchase subscriptions without a separate discussion."],
      ageRules:{"4-6":"An adult operates the tool. The child joins the activity, not an independent AI conversation.","7-11":"An adult chooses and operates the AI tool. The child tries first and discusses it with the adult afterwards.","12-14":"We use only tools that allow this age and follow their consent or supervision requirements. General chatbots require adult review first.","15-17":"We agree in advance which tools may be used. Independent use is only where terms allow, with regular discussion and review.","18":"We choose tools based on their terms, privacy and purpose. Review and discussion remain useful."},
      needRules:{study:"Try without AI first. Ask for a hint rather than a finished assignment and explain the solution in your own words.",creative:"Start with your own idea, avoid personal photos or other people's work without permission, and disclose AI's contribution.",research:"Start with reliable sources and cross-check information. Do not rely on answers without checked sources."},
      accessRules:{none:"Choose only basic functions that require no account. This does not automatically make a tool appropriate.",adult:"An adult checks terms, cost, age limits and privacy settings first. We do not share passwords."},
      rhythmRules:{each:"After each use, discuss: What did I learn? What did I do myself? What concerned me?",weekly:"Every week, discuss: What helped? What did not? Should we change a rule?"},
      heading:"Our family agreement",choose:"Choose age",check:"Before using any service, check the age limits and terms of that specific tool."
    }
  };
  function make({age,need,access,rhythm,lang="el"}={}){
    const c=config[lang]||config.el;
    if(![ [c.ageRules,age],[c.needRules,need],[c.accessRules,access],[c.rhythmRules,rhythm] ].every(([o,k])=>Object.hasOwn(o,k)))return null;
    return [c.heading+" • "+c.ages[age],c.check,c.ageRules[age],c.needRules[need],c.accessRules[access],...c.common,c.rhythmRules[rhythm]].join("\n\n");
  }
  function mount(doc){
    const host=doc?.getElementById("familyAgreement");
    if(!host)return;
    const initial=doc.documentElement.lang==="en"?"en":"el";
    const choices={age:"",need:"study",access:"none",rhythm:"each"};
    let lang=initial;
    const cEl=(tag,text)=>{const e=doc.createElement(tag);if(text)e.textContent=text;return e};
    function draw(){
      const c=config[lang];host.lang=lang;
      const title=cEl("h2",c.title);title.id="familyAgreementTitle";
      const langs=cEl("div");langs.className="family-agreement-langs";
      for(const [code,label] of [["el","Ελληνικά"],["en","English"]]){
        const b=cEl("button",label);b.type="button";b.setAttribute("aria-pressed",String(code===lang));b.onclick=()=>{lang=code;draw();host.querySelector(`button[lang="${code}"]`)?.focus()};b.lang=code;langs.append(b);
      }
      const form=cEl("form");form.className="family-agreement-form";
      const grid=cEl("div");grid.className="family-agreement-grid";
      for(const [key,field,options] of [["age","age","ages"],["need","need","needs"],["access","access","accesses"],["rhythm","rhythm","rhythms"]]){
        const label=cEl("label",c[field]);const select=cEl("select");select.name=key;select.required=true;
        if(key==="age"){const opt=cEl("option",c.choose);opt.value="";opt.disabled=true;select.append(opt)}
        (key==="age"?["4-6","7-11","12-14","15-17","18"].map(value=>[value,c[options][value]]):Object.entries(c[options])).forEach(([value,text])=>{const o=cEl("option",text);o.value=value;select.append(o)});
        select.value=choices[key];select.onchange=()=>{choices[key]=select.value;result.hidden=true;status.textContent=""};label.append(select);grid.append(label);
      }
      const submit=cEl("button",c.make);submit.type="submit";submit.className="btn";
      const result=cEl("div");result.hidden=true;result.className="family-agreement-result";
      const text=cEl("textarea");text.readOnly=true;text.rows=12;text.setAttribute("aria-label",c.heading);
      const copy=cEl("button",c.copy);copy.type="button";copy.className="btn secondary";
      const status=cEl("p");status.setAttribute("role","status");
      copy.onclick=async()=>{try{await navigator.clipboard.writeText(text.value);status.textContent=c.copied}catch(_){text.focus();text.select();status.textContent=c.copyFail}};
      result.append(text,copy,status);form.append(grid,submit);
      form.onsubmit=e=>{e.preventDefault();const output=make({...choices,lang});if(!output)return;text.value=output;result.hidden=false;status.textContent="";text.focus()};
      const catalog=cEl("a",c.catalog);catalog.href="/tools/";catalog.className="btn secondary";
      const notice=cEl("p",c.notice);notice.className="family-agreement-note";
      host.replaceChildren(title,langs,cEl("p",c.intro),form,result,notice,catalog);
    }
    draw();
  }
  return Object.freeze({make,mount});
});
