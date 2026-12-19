/** September 2026 tool audit + compact Tool Nutrition Labels. No DOM observers or polling. */
(function(){
  "use strict";
  if (typeof TOOLS === "undefined") return;

  const DATE = "2026-09-24";
  const DATE_EL = "24 Σεπτεμβρίου 2026";
  const DATE_EN = "24 September 2026";

  function patch(id, data){
    if (!TOOLS[id]) return;
    Object.assign(TOOLS[id], data || {}, {
      lastReviewed: DATE,
      lastReviewedEl: DATE_EL,
      lastReviewedEn: DATE_EN
    });
  }

  patch("photomath", {minAge:13, minAgeNote:"13+. Κάτω των 13 η χρήση απαγορεύεται. Για ανήλικο χρήστη απαιτείται άδεια γονέα ή νόμιμου κηδεμόνα όπου προβλέπεται.", auditSource:"https://photomath.com/terms/"});
  patch("miro-ai", {minAge:16, minAgeNote:"16+. Οι τρέχοντες Όροι Χρήσης της Miro δεν επιτρέπουν χρήση από άτομα κάτω των 16 ετών.", auditSource:"https://miro.com/legal/terms-of-service/"});
  patch("symbolab", {minAge:16, minAgeNote:"Στον ΕΟΧ/ΕΕ και στο Ηνωμένο Βασίλειο: 16+. Για την Ελλάδα χρησιμοποιούμε το όριο του ΕΟΧ.", auditSource:"https://www.symbolab.com/terms-of-use"});
  patch("scite", {minAge:13, minAgeNote:"13+. Η χρήση από άτομα κάτω των 13 ετών απαγορεύεται από τους Όρους του Scite.", auditSource:"https://scite.ai/terms"});
  patch("elicit", {minAge:13, minAgeNote:"13+ για άμεση χρήση. Για ανηλίκους εξακολουθούν να ισχύουν οι τοπικοί κανόνες και η γονική επίβλεψη όπου απαιτείται.", auditSource:"https://elicit.com/operations/terms"});
  patch("replit-ai", {minAge:13, minAgeNote:"13+. Κάτω των 18 απαιτείται άδεια γονέα ή κηδεμόνα σύμφωνα με τους τρέχοντες Όρους της Replit.", auditSource:"https://replit.com/terms-of-service"});
  patch("grammarly", {minAge:16, minAgeNote:"Για προσωπικό λογαριασμό ο οδηγός χρησιμοποιεί συντηρητική σύσταση 16+ σύμφωνα με το παράδειγμα ΕΕ των όρων του παρόχου. Η σχολική διαχειριζόμενη πρόσβαση έχει ξεχωριστούς κανόνες.", minAgeNoteEn:"For personal accounts the guide uses a conservative 16+ recommendation, following the EU example in the provider terms. Managed educational access has separate rules.", auditSource:"https://www.grammarly.com/terms"});
  patch("canva-magic", {minAge:15, minAgeNote:"Για προσωπική χρήση στην Ελλάδα χρησιμοποιούμε 15+. Για μικρότερες ηλικίες υπάρχει ξεχωριστή σχολική διαδρομή Canva Education με επίβλεψη.", auditSource:"https://www.canva.com/el_gr/politikes/terms-of-use/"});
  patch("github-copilot", {minAge:15, minAgeNote:"Για προσωπικό λογαριασμό στην Ελλάδα χρησιμοποιούμε 15+ ως ασφαλές όριο, λαμβάνοντας υπόψη και το τοπικό όριο ψηφιακής συγκατάθεσης.", auditSource:"https://docs.github.com/en/site-policy/github-terms/github-terms-of-service"});
  patch("quizlet", {minAge:13, minAgeNote:"Το Quizlet απευθύνεται κυρίως σε χρήστες 13+, με περιορισμένη εμπειρία/πρόσθετες δικλείδες για μικρότερους χρήστες όπου προβλέπεται.", auditSource:"https://quizlet.com/tos"});
  patch("magicschool", {minAge:18, minAgeNote:"Ο προσωπικός λογαριασμός εκπαιδευτικού είναι 18+. Οι μαθητές χρησιμοποιούν MagicStudent μόνο σε σχολικά/εκπαιδευτικά διαχειριζόμενο περιβάλλον.", auditSource:"https://www.magicschool.ai/privacy-security/student-data-policy"});
  patch("erla", {minAge:13, minAgeNote:"13+ ή το μεγαλύτερο νόμιμο όριο της χώρας.", auditSource:"https://erla.app/terms"});
  patch("elements-of-ai", {minAge:13, minAgeNote:"13+ με επαληθεύσιμη γονική/κηδεμονική συναίνεση όταν ο χρήστης είναι κάτω των 18.", auditSource:"https://community.elementsofai.com/terms"});
  patch("claude-academy", {minAge:15, minAgeNote:"Το 15+ εδώ είναι παιδαγωγική σύσταση για το εκπαιδευτικό περιεχόμενο της Academy. Το Claude.ai παραμένει 18+.", auditSource:"https://academy.claude.com/"});
  patch("chatgpt-edu", {minAge:15, pending:false, minAgeNote:"Στην Ελλάδα αφορά σχολικό πιλοτικό πρόγραμμα σε επιλεγμένα λύκεια και πρόσβαση μέσω συμμετέχουσας σχολικής μονάδας.", auditSource:"https://edugpt.sch.gr/features.php"});
  patch("khan-academy-kids", {minAge:2, minAgeNote:"Σχεδιασμένο για ηλικίες 2–8, δωρεάν, χωρίς διαφημίσεις και αγορές εντός εφαρμογής. Ρύθμιση από γονέα ή σχολείο. Η πολιτική απορρήτου προβλέπει επεξεργασία στοιχείων λογαριασμού, συσκευής και χρήσης παιδιών. Δεν είναι Khanmigo ούτε γενικός AI chatbot.", minAgeNoteEn:"Designed for ages 2–8, free, without ads or in-app purchases. Set up by a parent or school. The privacy policy describes processing of account, device and child usage information. It is not Khanmigo or a general AI chatbot.", auditSource:"https://learn.khanacademy.org/khan-academy-kids/"});

  patch("scratch", {minAge:8, minAgeNote:"Το 8+ είναι παιδαγωγική πρόταση του οδηγού, όχι όρος του παρόχου. Κάτω των 18 οι Όροι απαιτούν συμφωνία γονέα/κηδεμόνα· για νέο λογαριασμό κάτω των 16 η άδεια δίνεται μέσω email γονέα.", auditSource:"https://mitscratch.freshdesk.com/en/support/solutions/articles/4000219182-scratch-terms-of-service"});
  patch("chrome-music-lab", {minAge:6, minAgeNote:"Το 6+ είναι παιδαγωγική πρόταση του οδηγού. Δεν απαιτείται λογαριασμός.", auditSource:"https://musiclab.chromeexperiments.com/About"});
  patch("teachable-machine", {minAge:10, minAgeNote:"Το 10+ είναι παιδαγωγική πρόταση του οδηγού. Χωρίς λογαριασμό· τα δεδομένα εκπαίδευσης μένουν στον browser εκτός αν αποθηκεύσεις στο Google Drive.", auditSource:"https://blog.google/technology/ai/teachable-machine/"});

  ["scratch","chrome-music-lab","teachable-machine"].forEach((id)=>{ if(TOOLS[id]) Object.assign(TOOLS[id],{lastReviewed:"2026-10-02",lastReviewedEl:"2 Οκτωβρίου 2026",lastReviewedEn:"2 October 2026"}); });

  ["chatgpt","gemini","notebooklm","copilot","claude","perplexity","phet","google-arts-culture","gemini-education","ai-help"].forEach((id)=>patch(id, {}));

  // Explicit nutrition facts are used only when verified from current official sources.
  // The UI falls back to conservative text-derived inference for every other tool.
  patch("ai-help", {
    nutritionFacts:{
      greekEl:"Υποστήριξη Ελληνικών",greekEn:"Greek supported",
      costEl:"Δωρεάν",costEn:"Free",
      accountEl:"Χωρίς λογαριασμό με GPT-OSS 120B",accountEn:"No account with GPT-OSS 120B"
    },
    auditSource:"https://www.aitools4kids.gr/"
  });
  patch("chatgpt", {
    nutritionFacts:{
      greekEl:"Υποστήριξη Ελληνικών",greekEn:"Greek supported",
      costEl:"Δωρεάν + επί πληρωμή επιλογές",costEn:"Free + paid options"
    },
    nutritionSources:[
      "https://help.openai.com/el-gr/articles/8357869-how-to-change-your-language-setting-in-chatgpt",
      "https://help.openai.com/el-gr/articles/9275245-chatgpt-free-tier-faq"
    ]
  });
  patch("reading-coach", {
    nutritionFacts:{
      greekEl:"Υποστήριξη Ελληνικών",greekEn:"Greek supported",
      costEl:"Δωρεάν",costEn:"Free",
      accountEl:"Απαιτεί Microsoft λογαριασμό",accountEn:"Microsoft account required"
    },
    nutritionSources:[
      "https://support.microsoft.com/en-us/education/learning-accelerators/reading-coach-language-settings",
      "https://support.microsoft.com/en-us/education/learning-accelerators/getting-started-with-reading-coach"
    ]
  });
  patch("gemini-education", {
    nutritionFacts:{
      greekEl:"Υποστήριξη Ελληνικών",greekEn:"Greek supported",
      costEl:"Χωρίς κόστος για επιλέξιμα ιδρύματα",costEn:"No cost for qualifying institutions",
      accountEl:"Σχολικός / διαχειριζόμενος Google λογαριασμός",accountEn:"School / managed Google account"
    },
    nutritionSources:[
      "https://edu.google.com/ai/gemini-for-education/",
      "https://support.google.com/gemini/answer/13575153"
    ]
  });
  patch("notebooklm", {
    nutritionFacts:{
      greekEl:"Υποστήριξη Ελληνικών",greekEn:"Greek supported",
      costEl:"Δωρεάν βασική έκδοση + επί πληρωμή αναβαθμίσεις",costEn:"Free standard tier + paid upgrades",
      accountEl:"Απαιτεί Google λογαριασμό",accountEn:"Google account required"
    },
    nutritionSources:[
      "https://support.google.com/notebooklm/answer/16164461",
      "https://support.google.com/gemininotebook/answer/16213268"
    ]
  });
  patch("photomath", {
    nutritionFacts:{
      costEl:"Δωρεάν βασική έκδοση + επί πληρωμή επιλογές",costEn:"Free basic tier + paid options"
    },
    nutritionSources:["https://photomath.com/"]
  });
  patch("perplexity", {
    nutritionFacts:{
      costEl:"Δωρεάν βασικό πλάνο + επί πληρωμή επιλογές",costEn:"Free standard plan + paid options"
    },
    nutritionSources:["https://www.perplexity.ai/help-center/en/articles/11187416-which-perplexity-subscription-plan-is-right-for-you"]
  });
  patch("eur-lex", {
    nutritionFacts:{greekEl:"Πλήρης ελληνική διεπαφή/κείμενα ΕΕ",greekEn:"Greek interface and EU texts",costEl:"Δωρεάν",costEn:"Free",accountEl:"Χωρίς λογαριασμό για αναζήτηση",accountEn:"No account required for search"},
    nutritionSources:["https://eur-lex.europa.eu/content/welcome/about.html?locale=en"]
  });
  patch("curia", {
    nutritionFacts:{greekEl:"Υποστήριξη Ελληνικών",greekEn:"Greek supported",costEl:"Δωρεάν",costEn:"Free",accountEl:"Χωρίς λογαριασμό",accountEn:"No account required"},
    nutritionSources:["https://juris.curia.europa.eu/juris/recherche.jsf?language=el"]
  });
  patch("hudoc", {
    nutritionFacts:{costEl:"Δωρεάν",costEn:"Free",accountEl:"Χωρίς λογαριασμό",accountEn:"No account required"},
    nutritionSources:["https://www.echr.coe.int/hudoc-database"]
  });
  patch("ssrn", {
    nutritionFacts:{costEl:"Δωρεάν αναζήτηση / πολλά papers δωρεάν",costEn:"Free search / many papers free",accountEl:"Προαιρετικός λογαριασμός",accountEn:"Optional account"},
    nutritionSources:["https://www.ssrn.com/index.cfm/en/lsn/"]
  });
  patch("consensus", {
    nutritionFacts:{costEl:"Δωρεάν tier + επί πληρωμή πλάνα",costEn:"Free tier + paid plans",accountEl:"Λογαριασμός για πλήρη χρήση/αποθήκευση",accountEn:"Account for full use/saved work"},
    nutritionSources:["https://help.consensus.app/en/articles/10087865-subscription-plans"]
  });
  patch("semantic-scholar", {
    nutritionFacts:{costEl:"Δωρεάν",costEn:"Free",accountEl:"Προαιρετικός λογαριασμός για library/alerts",accountEn:"Optional account for library/alerts"},
    nutritionSources:["https://www.semanticscholar.org/"]
  });
  patch("biorender", {
    nutritionFacts:{costEl:"Δωρεάν βασικό πλάνο + επί πληρωμή",costEn:"Free basic plan + paid plans",accountEl:"Απαιτεί λογαριασμό",accountEn:"Account required"},
    nutritionSources:["https://www.biorender.com/pricing"]
  });
  patch("google-colab", {
    nutritionFacts:{costEl:"Δωρεάν βασική χρήση + επί πληρωμή υπολογιστικοί πόροι",costEn:"Free basic use + paid compute options",accountEl:"Google λογαριασμός για κανονική χρήση/αποθήκευση",accountEn:"Google account for normal use/saving"},
    nutritionSources:["https://research.google.com/colaboratory/faq.html"]
  });
  patch("codeai", {
    nutritionFacts:{
      costEl:"Δωρεάν curricula",costEn:"Free curricula",
      accountEl:"Πολλά tutorials χωρίς λογαριασμό · λογαριασμός για αποθήκευση προόδου",accountEn:"Many tutorials without account · account to save progress"
    },
    nutritionSources:[
      "https://code.org/en-US/curriculum/high-school",
      "https://support.code.org/hc/en-us/articles/44973066394765-How-can-I-get-access-to-AI-Tutor",
      "https://support.code.org/hc/en-us/articles/40542019587213-AI-Tutor-FAQ"
    ]
  });
  patch("immersive-reader", {
    nutritionFacts:{
      greekEl:"Υποστήριξη Ελληνικών",greekEn:"Greek supported",
      costEl:"Δωρεάν",costEn:"Free",
      accountEl:"Χωρίς ξεχωριστό λογαριασμό όπου είναι ενσωματωμένο",accountEn:"No separate account where built in"
    },
    nutritionSources:[
      "https://learn.microsoft.com/en-us/training/educator-center/product-guides/immersive-reader/",
      "https://support.microsoft.com/en-us/education/learning-accelerators/languages-and-products-supported-by-immersive-reader"
    ]
  });
  patch("elsa-speak", {
    nutritionFacts:{
      costEl:"Δωρεάν βασικό επίπεδο + επί πληρωμή Pro/Premium",costEn:"Free basic tier + paid Pro/Premium",
      accountEl:"13+ · κάτω των 18 με γονέα/κηδεμόνα",accountEn:"13+ · under 18 with parent/guardian involvement"
    },
    nutritionSources:[
      "https://elsaspeak.com/en/terms/",
      "https://elsaspeak.com/en/elsa-subscription"
    ]
  });
  patch("study-learn", {
    nutritionFacts:{
      costEl:"Χωρίς επιπλέον κόστος σε επιλέξιμες άδειες Microsoft 365 Education",costEn:"No extra cost with eligible Microsoft 365 Education licenses",
      accountEl:"Σχολικός Microsoft 365 λογαριασμός · 13+ · ενεργοποίηση από IT",accountEn:"School Microsoft 365 account · 13+ · IT enablement required"
    },
    nutritionSources:[
      "https://support.microsoft.com/en-us/education/copilot/study-learn-agent",
      "https://learn.microsoft.com/en-us/microsoft-365/education/guide/1-reference/enable-copilot-chat-for-learners"
    ]
  });
  patch("math-progress", {
    nutritionFacts:{
      costEl:"Μέσα στο Microsoft Teams for Education",costEn:"Included within Microsoft Teams for Education",
      accountEl:"Teacher-managed σχολικό Microsoft 365",accountEn:"Teacher-managed school Microsoft 365"
    },
    nutritionSources:["https://support.microsoft.com/en-us/education/learning-accelerators/getting-started-with-math-progress"]
  });
  patch("brisk", {
    nutritionFacts:{
      costEl:"Δωρεάν πλάνο εκπαιδευτικού + σχολικά πλάνα",costEn:"Free teacher plan + school plans",
      accountEl:"Απαιτεί λογαριασμό εκπαιδευτικού",accountEn:"Educator account required"
    },
    nutritionSources:["https://www.briskteaching.com/faq","https://www.briskteaching.com/privacy/privacy-center"]
  });
  patch("diffit", {
    nutritionFacts:{
      costEl:"Δωρεάν βασική έκδοση + σχολικά πλάνα",costEn:"Free basic tier + school plans",
      accountEl:"Λογαριασμός εκπαιδευτικού",accountEn:"Educator account"
    },
    nutritionSources:["https://web.diffit.me/pricing","https://web.diffit.me/faq"]
  });
  patch("snorkl", {
    nutritionFacts:{
      costEl:"Δωρεάν πλάνο εκπαιδευτικού + σχολικά πλάνα",costEn:"Free teacher plan + school plans",
      accountEl:"Teacher-managed σχολική χρήση",accountEn:"Teacher-managed school use"
    },
    nutritionSources:["https://snorkl.app/plans"]
  });
  patch("class-companion", {
    nutritionFacts:{
      costEl:"Δωρεάν για εκπαιδευτικό και μαθητές + σχολικά πλάνα",costEn:"Free for teachers and students + school plans",
      accountEl:"Οι μαθητές μπαίνουν με πρόσκληση εκπαιδευτικού",accountEn:"Students join by teacher invitation"
    },
    nutritionSources:["https://classcompanion.com/","https://help.classcompanion.com/articles/7742025570-what-is-the-student-experience"]
  });


  // Retain original audit dates; newer scoped facts take precedence over historical patches.
  if(typeof applyDecemberToolRecheck === 'function') Object.values(TOOLS).forEach(applyDecemberToolRecheck);

  // Catalogue consumes the reviewed records without starting homepage UI enrichment.
  if (document.currentScript?.hasAttribute("data-catalogue-data-only")) return;

  function language(){
    return document.documentElement.lang === "en" ? "en" : "el";
  }

  function textFor(tool){
    return [tool.name, tool.minAgeNote, tool.shortDescEl, tool.shortDescEn, tool.greekTips]
      .filter(Boolean)
      .join(" ")
      .toLocaleLowerCase("el-GR");
  }

  function hasAny(text, terms){
    return terms.some((term) => text.includes(term));
  }

  function unknown(lang){
    return lang === "el" ? "Δεν έχει επιβεβαιωθεί" : "Not yet verified";
  }

  function greekFact(tool, lang){
    const explicit=lang==="el"?tool.nutritionFacts?.greekEl:tool.nutritionFacts?.greekEn;
    if(explicit) return explicit;
    const text = textFor(tool);
    if (tool.isGreek || /\(ελληνικά\)/i.test(tool.name || "")) {
      return lang === "el" ? "Ελληνικό / Ελληνικά" : "Greek / Greek-language";
    }
    if (hasAny(text, ["μόνο στα αγγλικά", "μόνο σε αγγλικό κείμενο", "χωρίς επιλογή ελληνικών", "does not support greek", "english only"])) {
      return lang === "el" ? "Μόνο αγγλικά" : "English only";
    }
    if (hasAny(text, ["υποστηρίζει ελληνικά", "ελληνική διεπαφή", "ελληνικής γλώσσας", "στα ελληνικά", "greek interface", "supports greek"])) {
      return lang === "el" ? "Υποστήριξη Ελληνικών" : "Greek supported";
    }
    return unknown(lang);
  }

  function costFact(tool, lang){
    const explicit=lang==="el"?tool.nutritionFacts?.costEl:tool.nutritionFacts?.costEn;
    if(explicit) return explicit;
    // A word in a description does not establish a current free plan.
    return unknown(lang);
  }

  function accountFact(tool, lang){
    const explicit=lang==="el"?tool.nutritionFacts?.accountEl:tool.nutritionFacts?.accountEn;
    if(explicit) return explicit;
    const text = textFor(tool);
    if (hasAny(text, ["χωρίς λογαριασμό", "δεν χρειάζεται λογαριασμό", "no account", "without an account"])) {
      return lang === "el" ? "Χωρίς λογαριασμό για βασική χρήση" : "No account for basic use";
    }
    if (hasAny(text, ["απαιτεί λογαριασμό", "μέσω σχολικού λογαριασμού", "requires an account", "requires account"])) {
      return lang === "el" ? "Απαιτεί λογαριασμό" : "Account required";
    }
    return unknown(lang);
  }

  function accessibilityFact(tool, lang){
    const info = typeof ACCESSIBILITY_INFO !== "undefined" ? ACCESSIBILITY_INFO[tool.id] : null;
    if (!info) return unknown(lang);
    const labels = {
      good: lang === "el" ? "Τεκμηριωμένη υποστήριξη" : "Documented support",
      partial: lang === "el" ? "Μερική / μεικτή τεκμηρίωση" : "Partial / mixed evidence",
      caution: lang === "el" ? "Τεκμηριωμένη ανησυχία" : "Documented concern",
      none: lang === "el" ? "Δεν βρέθηκε τεκμηρίωση" : "No evidence found"
    };
    return labels[info.status] || unknown(lang);
  }

  function ensureStyles(){
    if (document.getElementById("toolNutritionStyles")) return;
    const style = document.createElement("style");
    style.id = "toolNutritionStyles";
    style.textContent = `
      .tool-card__nutrition{margin:12px 0 4px;border:1px solid #DCE4EE;border-radius:10px;background:#F8FAFC;overflow:hidden}
      .tool-card__nutrition summary{cursor:pointer;list-style:none;padding:9px 11px;font-size:.78rem;font-weight:800;color:#243447;display:flex;align-items:center;gap:6px;min-height:40px}
      .tool-card__nutrition summary::-webkit-details-marker{display:none}
      .tool-card__nutrition summary::after{content:"+";margin-left:auto;font-size:1rem;line-height:1}
      .tool-card__nutrition[open] summary::after{content:"−"}
      .tool-card__nutrition summary:focus-visible{outline:3px solid #174A72;outline-offset:-3px}
      .tool-card__nutrition-grid{display:grid;grid-template-columns:minmax(110px,.8fr) minmax(0,1.2fr);margin:0;padding:0 11px 10px;gap:0}
      .tool-card__nutrition-row{display:contents}
      .tool-card__nutrition-key,.tool-card__nutrition-value{margin:0;padding:6px 0;border-top:1px solid #E5EAF0;font-size:.76rem;line-height:1.35}
      .tool-card__nutrition-key{font-weight:800;color:#334155;padding-right:10px}
      .tool-card__nutrition-value{color:#475569;overflow-wrap:anywhere}
      .tool-card__nutrition-note{margin:0;padding:0 11px 10px;font-size:.7rem;line-height:1.4;color:#5B6573}
      .tool-card__nutrition-note a{color:#174A72}
      @media (max-width:520px){
        .tool-card__nutrition-grid{grid-template-columns:1fr}
        .tool-card__nutrition-row{display:block;border-top:1px solid #E5EAF0;padding:6px 0}
        .tool-card__nutrition-key,.tool-card__nutrition-value{display:block;border:0;padding:0}
        .tool-card__nutrition-value{margin-top:2px}
      }
    `;
    document.head.appendChild(style);
  }

  function row(documentRef, key, value){
    const wrap = documentRef.createElement("div");
    wrap.className = "tool-card__nutrition-row";
    const dt = documentRef.createElement("dt");
    dt.className = "tool-card__nutrition-key";
    dt.textContent = key;
    const dd = documentRef.createElement("dd");
    dd.className = "tool-card__nutrition-value";
    dd.textContent = value;
    wrap.append(dt, dd);
    return wrap;
  }

  function toolIdFromCard(card){
    const link = card.querySelector('.tool-card__link[href*="/tools/"]');
    if (!link) return "";
    const match = link.getAttribute("href")?.match(/\/tools\/([^/?#]+)\.html/i);
    return match ? decodeURIComponent(match[1]) : "";
  }

  function enrichCard(card){
    const id = toolIdFromCard(card);
    const tool = id ? TOOLS[id] : null;
    if (!tool) return;

    const lang = language();
    const existing = card.querySelector(".tool-card__nutrition");
    if (existing?.dataset.lang === lang) return;
    if (existing) existing.remove();

    const details = document.createElement("details");
    details.className = "tool-card__nutrition";
    details.dataset.lang = lang;

    const summary = document.createElement("summary");
    summary.textContent = lang === "el" ? "ℹ️ Στοιχεία εργαλείου" : "ℹ️ Tool facts";
    details.appendChild(summary);

    const dl = document.createElement("dl");
    dl.className = "tool-card__nutrition-grid";
    const keys = lang === "el"
      ? ["Ηλικία", "Ελληνικά", "Κόστος", "Λογαριασμός", "Προσβασιμότητα", "Έλεγχος"]
      : ["Age", "Greek", "Cost", "Account", "Accessibility", "Reviewed"];
    const values = [
      (lang === "el" ? tool.ageAccessEl : tool.ageAccessEn) || (Number.isFinite(tool.guideMinAge) ? `${Math.max(tool.guideMinAge, tool.minAge || 0)}+ · ${lang === "el" ? "Σύσταση οδηγού" : "Guide recommendation"}` : typeof tool.minAge === "number" ? `${tool.minAge}+` : unknown(lang)),
      greekFact(tool, lang),
      costFact(tool, lang),
      accountFact(tool, lang),
      accessibilityFact(tool, lang),
      lang === "el" ? (tool.lastReviewedEl || unknown(lang)) : (tool.lastReviewedEn || unknown(lang))
    ];
    keys.forEach((key, index) => dl.appendChild(row(document, key, values[index])));
    details.appendChild(dl);
    if(tool.sourceRecheck){const p=document.createElement("p");p.className="tool-card__nutrition-note";p.textContent=(lang==="el"?"Μερικός επανέλεγχος πηγών: ":"Scoped source recheck: ")+tool.sourceRecheck.date;details.appendChild(p);}

    const note = document.createElement("p");
    note.className = "tool-card__nutrition-note";
    if (lang === "el") {
      note.append("Δείχνουμε μόνο ό,τι προκύπτει από τα τεκμηριωμένα στοιχεία του οδηγού. Το πεδίο λογαριασμού δεν αποτελεί πλήρη έλεγχο ιδιωτικότητας. ");
      const link = document.createElement("a");
      link.href = "/accessibility.html";
      link.textContent = "Στοιχεία προσβασιμότητας";
      note.appendChild(link);
    } else {
      note.append("We show only what is supported by the guide's documented evidence. The account field is not a full privacy audit. ");
      const link = document.createElement("a");
      link.href = "/accessibility.html";
      link.textContent = "Accessibility evidence";
      note.appendChild(link);
    }
    details.appendChild(note);

    const actions = card.querySelector(".tool-card__actions");
    card.insertBefore(details, actions || null);
  }

  function enrichAll(){
    ensureStyles();
    document.querySelectorAll(".tool-card").forEach(enrichCard);
  }

  let scheduled = false;
  function schedule(){
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      enrichAll();
    });
  }

  schedule();
  document.addEventListener("click", schedule);
  document.addEventListener("change", schedule);
  window.addEventListener("popstate", schedule);
  window.addEventListener("hashchange", schedule);
  window.addEventListener("load", schedule, {once:true});

  window.AITOOLSKIDS_TOOL_AUDIT = Object.freeze({
    updated:DATE,
    count:Object.keys(TOOLS).length,
    mode:"data-plus-nutrition-labels",
    nutritionLabels:true,
    privacyAuditClaim:false
  });
})();
