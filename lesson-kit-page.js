/* Lesson Kit page. Builder for adults, launcher for students. No network, no storage.
 * All catalogue text is inserted with textContent; nothing from the URL is ever parsed as HTML. */
(function () {
  "use strict";
  const Kit = window.AITOOLSKIDS_LESSON_KIT;
  const DATA = window.AITOOLSKIDS_LESSON_KIT_DATA;
  // data.js declares a top-level `const TOOLS`, visible to later classic scripts but not on window.
  const CATALOG = typeof TOOLS !== "undefined" ? TOOLS : null; // eslint-disable-line no-undef
  if (!Kit || !DATA || !CATALOG) return;

  const english = document.documentElement.lang === "en";
  const tr = (el, en) => english ? en : el;
  const verbs = english ? ["Explore", "Practise", "Create", "Read", "Check", "Research"] : Kit.VERBS;
  const aiLevels = english ? ["I work without AI today", "AI gives me ideas, not answers", "I work on my own first, then check with AI"] : Kit.AI_LEVELS;
  const reasonEn = {
    "Δεν υπάρχει στον κατάλογο":"Not in the catalogue","Δεν διατίθεται ακόμη":"Not available yet","Μόνο για ενήλικες ή προετοιμασία από ενήλικα":"Adults or adult preparation only","Μόνο μέσω σχολικού λογαριασμού":"School account required","Δεν έχει ηλικιακή αξιολόγηση":"Age suitability not reviewed","Έχει αγορές, συνδρομή ή διαφημίσεις":"Purchases, subscriptions or ads","Δεν έχει ελεγχθεί για αγορές":"Purchases not reviewed","Δεν έχει κωδικό τσάντας":"No kit code","Για ηλικίες έως 8":"For ages up to 8","Εντός ηλικιακού ορίου":"Within age range",
    "Μοιάζει με email.":"Looks like an email address.","Μοιάζει με αριθμό τηλεφώνου.":"Looks like a phone number.","Περιέχει μεγάλο αριθμό (ΑΜΚΑ ή αριθμό μητρώου;).":"Contains a long number (possibly an identification number).","Μοιάζει με όνομα χρήστη.":"Looks like a username."
  };
  const localReason = value => !english || !value ? value : reasonEn[value] || value.replace(/^Για ηλικίες (\d+)\+$/, "For ages $1+");
  const description = id => firstSentence(english ? tool(id).shortDescEn || "See the tool guide for details." : tool(id).shortDescEl);
  const $ = (id) => document.getElementById(id);
  const el = (tag, props = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (k === "class") n.className = v;
      else if (k === "text") n.textContent = v;
      else if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
      else if (v !== false && v != null) n.setAttribute(k, v === true ? "" : v);
    }
    kids.flat().forEach((c) => c != null && n.append(c));
    return n;
  };
  const COLORS = ["#1D5D8C", "#b8461f", "#6d3f9a", "#2b6b5a", "#8a5a00", "#4b4fb0"];
  const norm = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ς/g, "σ");
  const GL = { α:"a",β:"v",γ:"g",δ:"d",ε:"e",ζ:"z",η:"i",θ:"th",ι:"i",κ:"k",λ:"l",μ:"m",ν:"n",ξ:"x",ο:"o",π:"p",ρ:"r",σ:"s",τ:"t",υ:"y",φ:"f",χ:"x",ψ:"ps",ω:"o" };
  const latin = (s) => [...norm(s)].map((c) => GL[c] || c).join("").replace(/ch/g, "x").replace(/h/g, "i").replace(/w/g, "o").replace(/u/g, "y");
  const firstSentence = (s) => (String(s || "").match(/^[^.!;]*[.!;]?/) || [""])[0].trim();
  const tool = (id) => CATALOG[id] || {};
  const name = (id) => String(english && id === "digital-tutoring" ? "Greek Public Digital Tutoring" : tool(id).name || id).replace(/\s*\(.*\)\s*$/, "");
  const url = (id) => (/^https:\/\//.test(tool(id).url || "") ? tool(id).url : "/tools/" + id + ".html");

  let st = { band: 1, title: "", tools: [], ask: true, ai: 1, time: 2, q: "" };

  /* ---------- builder ---------- */
  function chips(host, items, current, onPick) {
    host.replaceChildren(...items.map((label, i) => el("button", { type: "button", "aria-pressed": String(i === current), text: label, onclick: () => onPick(i) })));
  }
  function renderBuilder() {
    chips($("bands"), Kit.BANDS.map((b) => b.label + tr(" ετών", " years old")), st.band, (i) => {
      st.band = i;
      st.tools = st.tools.filter((x) => Kit.eligibility(x.id, i, CATALOG, DATA).ok);
      renderBuilder();
    });
    chips($("ai"), [tr("Χωρίς AI", "No AI"), tr("AI μόνο για ιδέες", "AI for ideas only"), tr("AI για έλεγχο", "AI for checking")], st.ai, (i) => { st.ai = i; renderBuilder(); });
    chips($("times"), Kit.TIMES.map((m) => (m ? m + tr(" λεπτά", " minutes") : tr("Χωρίς όριο", "No time limit"))), st.time, (i) => { st.time = i; renderBuilder(); });
    const lock = Kit.adultAlways(st.band);
    $("ask").checked = st.ask || lock;
    $("ask").disabled = lock;
    $("askwrap").classList.toggle("lock", lock);
    $("asknote").textContent = lock ? tr("Ως τα 12 είναι πάντα ενεργός.", "Always required up to age 12.") : tr("Ο μαθητής επιβεβαιώνει ότι υπάρχει ενήλικας κοντά.", "The student confirms an adult is nearby.");
    const aiTools = st.tools.filter((x) => tool(x.id).isAi).map((x) => name(x.id));
    $("aiwarn").textContent = st.ai === 0 && aiTools.length ? tr("Προσοχή: ", "Note: ") + aiTools.join(", ") + tr(" χρησιμοποιεί AI.", " uses AI.") : tr("Ο κανόνας εμφανίζεται στον μαθητή.", "The student will see this rule.");
    const w = Kit.personalDataWarning(st.title);
    $("piiwarn").hidden = !w;
    $("piiwarn").textContent = w ? localReason(w) + tr(" Αφαίρεσέ το για να μοιραστείς την τσάντα.", " Remove it before sharing the kit.") : "";
    $("reviewed").textContent = tr("Από τον κατάλογο του aitools4kids. Επιλογή βάσει του καταλόγου: ", "From the aitools4kids catalogue. Selection reviewed: ") + DATA.REVIEWED + ".";
    renderTools();
    renderPicked();
    renderShare();
  }
  function matches(id) {
    if (!st.q.trim()) return true;
    const hay = norm(name(id) + " " + (tool(id).shortDescEl || "") + " " + (tool(id).shortDescEn || ""));
    return st.q.split(/\s+/).filter(Boolean).every((w) => hay.includes(norm(w)) || latin(hay).includes(latin(w)));
  }
  function toolCard(id, e) {
    const on = st.tools.some((x) => x.id === id);
    const full = st.tools.length >= Kit.MAX_TOOLS;
    const tags = el("div", { class: "tags" },
      el("span", { class: "tag " + e.level, text: e.level === "blocked" ? tr("Δεν μπαίνει", "Not eligible") : e.level === "warn" ? localReason(e.reason) : tr("Εντός ηλικιακού ορίου", "Within age range") }),
      e.ok && e.adult ? el("span", { class: "tag", text: tr("Με ενήλικα", "With an adult") }) : null,
      tool(id).isAi ? el("span", { class: "tag", text: tr("Με AI", "Uses AI") }) : null);
    const action = e.ok
      ? el("button", { type: "button", "aria-pressed": String(on), disabled: !on && full, text: on ? tr("Αφαίρεση", "Remove") : full ? tr("Γέμισε η τσάντα", "Kit is full") : tr("Βάλ’ το στην τσάντα", "Add to kit"), onclick: () => toggle(id) })
      : el("div", { class: "why", text: localReason(e.reason) });
    return el("div", { class: "tool" + (on ? " on" : "") + (e.ok ? "" : " blk") },
      el("h3", { text: name(id) }), el("p", { text: description(id) }), tags, action,
      el("p", { class: "small" }, el("a", { href: "/tools/" + id + ".html", text: tr("Καρτέλα εργαλείου", "Tool guide (Greek)") })));
  }
  function renderTools() {
    const ids = Object.keys(DATA.PURCHASE_FREE).filter((id) => CATALOG[id] && matches(id));
    const rows = ids.map((id) => [id, Kit.eligibility(id, st.band, CATALOG, DATA)]);
    const ok = rows.filter(([, e]) => e.ok).sort((a, b) => (a[1].level === "ok" ? 0 : 1) - (b[1].level === "ok" ? 0 : 1));
    const blocked = rows.filter(([, e]) => !e.ok);
    $("tools").replaceChildren(...(ok.length ? ok.map(([id, e]) => toolCard(id, e)) : [el("p", { class: "hint", text: tr("Δεν βρέθηκε κατάλληλο εργαλείο. Δοκίμασε άλλη λέξη ή ηλικία.", "No suitable tool found. Try another word or age range.") })]));
    $("blockedSum").textContent = tr("Δεν μπαίνουν στην τσάντα (", "Not eligible (") + blocked.length + tr(") και γιατί", ") and why");
    $("blocked").replaceChildren(...blocked.map(([id, e]) => toolCard(id, e)));
  }
  function toggle(id) {
    const i = st.tools.findIndex((x) => x.id === id);
    if (i >= 0) st.tools.splice(i, 1);
    else if (st.tools.length < Kit.MAX_TOOLS && Kit.eligibility(id, st.band, CATALOG, DATA).ok) st.tools.push({ id, verb: 0 });
    renderBuilder();
  }
  function renderPicked() {
    if (!st.tools.length) return $("picked").replaceChildren(el("p", { class: "hint", text: tr("Η τσάντα είναι άδεια.", "The kit is empty.") }));
    $("picked").replaceChildren(el("b", { text: tr("Στην τσάντα (", "In the kit (") + st.tools.length + "/" + Kit.MAX_TOOLS + ")" }), ...st.tools.map((x, i) => {
      const sel = el("select", { "aria-label": tr("Τι κάνει ο μαθητής στο ", "Student activity in ") + name(x.id), onchange: (ev) => { x.verb = Number(ev.target.value); renderShare(); } },
        verbs.map((v, j) => el("option", { value: String(j), selected: j === x.verb, text: v })));
      return el("div", { class: "pk" }, el("b", { text: name(x.id) }), sel,
        el("button", { type: "button", "aria-label": tr("Πιο πάνω", "Move up"), disabled: i === 0, text: "↑", onclick: () => { [st.tools[i - 1], st.tools[i]] = [st.tools[i], st.tools[i - 1]]; renderBuilder(); } }),
        el("button", { type: "button", text: tr("Αφαίρεση", "Remove"), onclick: () => toggle(x.id) }));
    }));
  }
  function kitUrl(code) { return location.origin + location.pathname + "#" + code; }
  function renderShare() {
    const box = $("share");
    const blocked = Kit.personalDataWarning(st.title);
    if (!st.tools.length || blocked) {
      box.replaceChildren(el("h2", { text: tr("Κοινοποίηση", "Share") }), el("p", { class: "small", text: blocked ? tr("Αφαίρεσε το προσωπικό στοιχείο από τον τίτλο.", "Remove the personal information from the title.") : tr("Βάλε τουλάχιστον ένα εργαλείο για να πάρεις σύνδεσμο και QR.", "Add at least one tool to get a link and QR code.") }));
      return;
    }
    const code = Kit.encode(st, DATA);
    const link = kitUrl(code);
    const qrBox = el("div", { id: "qr" });
    try {
      const qr = window.qrcode(0, "M"); qr.addData(link); qr.make();
      qrBox.append(el("img", { src: qr.createDataURL(6, 2), alt: tr("QR για την τσάντα του μαθήματος", "Lesson Kit QR code") }));
    } catch (_) { qrBox.hidden = true; }
    const status = el("p", { class: "status", role: "status" });
    const copy = async (text, ok) => { try { await navigator.clipboard.writeText(text); status.textContent = ok; } catch (_) { status.textContent = tr("Επίλεξε και αντίγραψε τον σύνδεσμο.", "Select and copy the link."); } };
    box.replaceChildren(el("h2", { text: tr("Κοινοποίηση", "Share") }), qrBox,
      el("div", { class: "code", text: link }),
      el("div", { class: "acts" },
        el("a", { class: "btn pri", href: "#" + code, text: tr("Άνοιξε ως μαθητής", "Open as a student") }),
        el("button", { type: "button", text: tr("Αντιγραφή συνδέσμου", "Copy link"), onclick: () => copy(link, tr("Ο σύνδεσμος αντιγράφηκε.", "Link copied.")) }),
        el("button", { type: "button", text: tr("Οδηγίες για την τάξη", "Classroom instructions"), onclick: () => copy(classText(link), tr("Οι οδηγίες αντιγράφηκαν.", "Instructions copied.")) })),
      status,
      el("p", { class: "small", text: tr("Η τσάντα βρίσκεται μόνο μέσα στον σύνδεσμο, μετά το #. Δεν στέλνεται σε διακομιστή και δεν αποθηκεύεται.", "The kit lives only in the link, after #. It is not sent to or stored on a server.") }));
  }
  function classText(link) {
    const lines = st.tools.map((x, i) => (i + 1) + ". " + verbs[x.verb] + ": " + name(x.id));
    const rules = [tr("Δεν γράφω όνομα, φωτογραφία, διεύθυνση ή σχολείο.", "I do not share my name, photo, address or school."), tr("Δεν πατάω «Αγορά» ή «Συνδρομή».", "I do not click Buy or Subscribe."), aiLevels[st.ai] + "."];
    if (st.ask || Kit.adultAlways(st.band)) rules.push(tr("Ρωτάω ενήλικα πριν ανοίξω ένα εργαλείο.", "I ask an adult before opening a tool."));
    if (Kit.TIMES[st.time]) rules.push(tr("Χρόνος: ", "Time: ") + Kit.TIMES[st.time] + tr(" λεπτά.", " minutes."));
    rules.push(tr("Αν κάτι με στενοχωρήσει, κλείνω την οθόνη και το λέω σε ενήλικα.", "If something upsets me, I close the screen and tell an adult."));
    return tr("Τσάντα μαθήματος: ", "Lesson Kit: ") + (st.title || tr("Σημερινό μάθημα", "Today's lesson")) + " · " + Kit.BANDS[st.band].label + tr(" ετών\n", " years old\n") + lines.join("\n") + tr("\n\nΚανόνες:\n- ", "\n\nRules:\n- ") + rules.join("\n- ") + tr("\n\nΣύνδεσμος: ", "\n\nLink: ") + link;
  }

  /* ---------- student ---------- */
  let kit = null, big = false, left = 0, timer = null;
  function renderStudent() {
    const s = $("student");
    s.classList.toggle("big", big);
    const rules = [tr("Δεν γράφω το όνομά μου", "I do not share my name"), tr("Δεν πατάω «Αγορά»", "I do not click Buy"), aiLevels[kit.ai]];
    if (kit.ask) rules.push(tr("Ρωτάω ενήλικα πρώτα", "I ask an adult first"));
    const tiles = kit.tools.length
      ? el("div", { class: "tiles" }, kit.tools.map((x, i) => {
          const e = Kit.eligibility(x.id, kit.band, CATALOG, DATA);
          return el("button", { type: "button", class: "tile", style: "background:" + COLORS[i % COLORS.length], onclick: () => gate(x) },
            e.adult || kit.ask ? el("span", { class: "adult", text: tr("Με ενήλικα", "With an adult") }) : null,
            el("span", { class: "v", text: (i + 1) + ". " + verbs[x.verb] }),
            el("span", { class: "n", text: name(x.id) }),
            el("span", { class: "d", text: description(x.id) }));
        }))
      : el("div", { class: "empty", text: tr("Η τσάντα είναι άδεια ή ο σύνδεσμος δεν είναι σωστός. Ζήτα από τον εκπαιδευτικό να τον ξαναστείλει.", "The kit is empty or the link is invalid. Ask your teacher to send it again.") });
    const t = Kit.TIMES[kit.time];
    s.replaceChildren(
      el("div", { class: "sbar" }, el("div", { class: "in" },
        el("div", {}, el("h1", { text: kit.title || tr("Το σημερινό μάθημα", "Today's lesson") }), el("p", { text: tr("Διάλεξε ένα εργαλείο για να ξεκινήσεις.", "Choose a tool to start.") })),
        el("div", { class: "acts" },
          "speechSynthesis" in window ? el("button", { type: "button", text: tr("Διάβασέ το δυνατά (τοπικά)", "Read it aloud (locally)"), onclick: say }) : null,
          el("button", { type: "button", "aria-pressed": String(big), text: tr("Μεγάλα γράμματα", "Large text"), onclick: () => { big = !big; renderStudent(); } }),
          el("button", { type: "button", text: tr("Χρειάζομαι βοήθεια", "I need help"), onclick: help })))),
      el("div", { class: "sbody" },
        el("div", {}, rules.map((r) => el("span", { class: "rl", text: r }))),
        t ? el("div", { class: "timer" }, el("b", { id: "tlab", text: tr("Χρόνος: ", "Time: ") + t + tr(" λεπτά", " minutes") }), el("div", { class: "track" }, el("i", { id: "tbar" })), el("button", { type: "button", id: "tgo", text: tr("Ξεκίνα", "Start"), onclick: runTimer })) : null,
        tiles,
        el("p", { class: "small", style: "margin-top:22px" }, tr("Δεν κρατάμε τίποτα για σένα. ", "We do not store your kit. "), el("a", { href: "#", text: tr("Για ενήλικες: φτιάξε νέα τσάντα", "For adults: create a new kit") }))));
  }
  function openDialog(children) {
    const d = $("dlg");
    d.replaceChildren(...children);
    if (typeof d.showModal === "function") d.showModal(); else d.setAttribute("open", "");
  }
  function closeDialog() { const d = $("dlg"); if (d.open) d.close ? d.close() : d.removeAttribute("open"); try { speechSynthesis.cancel(); } catch (_) {} }
  function gate(x) {
    const e = Kit.eligibility(x.id, kit.band, CATALOG, DATA);
    const checks = [tr("Δεν θα γράψω όνομα, φωτογραφία, διεύθυνση ή σχολείο.", "I will not share my name, photo, address or school."), tr("Δεν πατάω «Αγορά» ή «Συνδρομή». Αν μου ζητηθεί, ρωτάω ενήλικα.", "I do not click Buy or Subscribe. If asked, I ask an adult.")];
    if (tool(x.id).isAi) checks.push(tr("Το AI κάνει λάθη. Θα ελέγξω ό,τι μου πει.", "AI can make mistakes. I will check what it tells me."));
    checks.push(tr("Αν δω κάτι που με στενοχωρεί, κλείνω την οθόνη και το λέω.", "If I see something upsetting, I close the screen and tell an adult."));
    if (e.adult || kit.ask) checks.push(Kit.needsAccount(tool(x.id)) ? tr("Ένας ενήλικας θα με συνδέσει στον λογαριασμό.", "An adult will sign me in.") : tr("Ένας ενήλικας είναι δίπλα μου.", "An adult is with me."));
    const go = el("button", { type: "button", class: "btn pri go", disabled: true, text: tr("Άνοιξε το ", "Open ") + name(x.id), onclick: () => { if (!go.disabled) window.open(url(x.id), "_blank", "noopener,noreferrer"); } });
    const boxes = checks.map((c) => el("input", { type: "checkbox" }));
    boxes.forEach((b) => b.addEventListener("change", () => go.disabled = !boxes.every((y) => y.checked)));
    openDialog([el("h2", { id: "dlgTitle", text: verbs[x.verb] + ": " + name(x.id) }), el("p", { text: tr("Πριν φύγεις από τη σελίδα, τσέκαρε:", "Before leaving this page, check:") }),
      ...checks.map((c, i) => el("label", { class: "chk" }, boxes[i], c)), go,
      el("p", { class: "small", text: tr("Ανοίγει ο επίσημος ιστότοπος σε νέα καρτέλα.", "The official website opens in a new tab.") }),
      el("button", { type: "button", style: "width:100%", text: tr("Πίσω", "Back"), onclick: closeDialog })]);
  }
  function help() {
    openDialog([el("h2", { id: "dlgTitle", text: tr("Δείξε αυτό σε έναν ενήλικα", "Show this to an adult") }), el("div", { class: "helpcard", text: tr("Χρειάζομαι βοήθεια με την τσάντα του μαθήματος.", "I need help with the Lesson Kit.") }),
      el("p", { text: tr("Αν είδες κάτι που σε τρόμαξε ή σε στενοχώρησε, κλείσε την οθόνη και πες το σε γονιό ή εκπαιδευτικό. Δεν έκανες κάτι λάθος.", "If you saw something that frightened or upset you, close the screen and tell a parent or teacher. You did nothing wrong.") }),
      el("p", { text: tr("Δωρεάν, όλο το 24ωρο: 1056 ή 116 111 (Το Χαμόγελο του Παιδιού). Σε άμεσο κίνδυνο: 112.", "In Greece, free and available 24/7: 1056 or 116 111 (The Smile of the Child). In immediate danger, call 112.") }),
      el("button", { type: "button", class: "pri go", text: tr("Εντάξει", "OK"), onclick: closeDialog })]);
  }
  function say() {
    try {
      speechSynthesis.cancel();
      const text = (kit.title || tr("Το σημερινό μάθημα", "Today's lesson")) + tr(". Διάλεξε ένα εργαλείο. ", ". Choose a tool. ") + kit.tools.map((x, i) => (i + 1) + ". " + verbs[x.verb] + ": " + name(x.id) + ".").join(" ") + tr(" Θυμήσου: δεν γράφω το όνομά μου.", " Remember: do not share your name.");
      const voice = speechSynthesis.getVoices().find(v => v.localService && (english ? /^en(?:-|$)/i : /^el(?:-|$)/i).test(v.lang));
      if (!voice) { openDialog([el("h2", { id: "dlgTitle", text: tr("Η τοπική ελληνική φωνή δεν είναι διαθέσιμη", "A local English voice is not available") }), el("button", { type: "button", text: tr("Πίσω", "Back"), onclick: closeDialog })]); return; }
      const u = new SpeechSynthesisUtterance(text); u.voice = voice; u.lang = english ? "en-GB" : "el-GR"; u.rate = 0.95; speechSynthesis.speak(u);
    } catch (_) {}
  }
  function runTimer() {
    const total = Kit.TIMES[kit.time] * 60;
    if (timer) { clearInterval(timer); timer = null; $("tgo").textContent = tr("Συνέχισε", "Resume"); return; }
    if (!left) left = total;
    $("tgo").textContent = tr("Παύση", "Pause");
    timer = setInterval(() => {
      left -= 1;
      $("tlab").textContent = left > 0 ? tr("Απομένουν ", "Remaining ") + Math.floor(left / 60) + ":" + String(left % 60).padStart(2, "0") : tr("Τέλος χρόνου. Κάνε ένα διάλειμμα.", "Time is up. Take a break.");
      $("tbar").style.width = (left / total) * 100 + "%";
      if (left <= 0) { clearInterval(timer); timer = null; left = 0; $("tgo").textContent = tr("Ξανά", "Again"); }
    }, 1000);
  }

  /* ---------- routing ---------- */
  function route() {
    closeDialog();
    if (timer) { clearInterval(timer); timer = null; } left = 0;
    const h = location.hash.slice(1);
    document.body.classList.toggle("lesson-kit-student", h.startsWith("kit-"));
    if (h.startsWith("kit-")) {
      kit = Kit.decode(h, CATALOG, DATA) || { band: 1, ask: true, ai: 0, time: 0, title: "", tools: [] };
      $("builder").hidden = true; $("student").hidden = false;
      renderStudent(); scrollTo(0, 0);
    } else {
      $("student").hidden = true; $("builder").hidden = false;
      if (h.startsWith("edit-kit-")) {
        const restored = Kit.decode(h.slice(5), CATALOG, DATA);
        if (restored) { st = {...restored, q: ""}; $("title").value = st.title; $("q").value = ""; }
      }
      renderBuilder();
    }
  }
  $("title").addEventListener("input", (e) => { st.title = e.target.value; const w = Kit.personalDataWarning(st.title); $("piiwarn").hidden = !w; $("piiwarn").textContent = w ? localReason(w) + tr(" Αφαίρεσέ το για να μοιραστείς την τσάντα.", " Remove it before sharing the kit.") : ""; renderShare(); });
  $("q").addEventListener("input", (e) => { st.q = e.target.value; renderTools(); });
  $("ask").addEventListener("change", (e) => { st.ask = e.target.checked; renderShare(); });
  $("kitLanguage").addEventListener("click", () => {
    const target = english ? "/tsanta.html" : "/en/lesson-kit.html";
    if (location.hash.startsWith("#kit-")) { location.href = target + location.hash; return; }
    if (Kit.personalDataWarning(st.title)) { $("title").focus(); return; }
    const code = Kit.encode(st, DATA);
    location.href = target + "#edit-" + code;
  });
  window.addEventListener("hashchange", route);
  route();
})();

