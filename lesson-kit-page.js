/* Lesson Kit page. Builder for adults, launcher for students. No network, no storage.
 * All catalogue text is inserted with textContent; nothing from the URL is ever parsed as HTML. */
(function () {
  "use strict";
  const Kit = window.AITOOLSKIDS_LESSON_KIT;
  const DATA = window.AITOOLSKIDS_LESSON_KIT_DATA;
  // data.js declares a top-level `const TOOLS`, visible to later classic scripts but not on window.
  const CATALOG = typeof TOOLS !== "undefined" ? TOOLS : null; // eslint-disable-line no-undef
  if (!Kit || !DATA || !CATALOG) return;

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
  const name = (id) => String(tool(id).name || id).replace(/\s*\(.*\)\s*$/, "");
  const url = (id) => (/^https:\/\//.test(tool(id).url || "") ? tool(id).url : "/tools/" + id + ".html");

  let st = { band: 1, title: "", tools: [], ask: true, ai: 1, time: 2, q: "" };

  /* ---------- builder ---------- */
  function chips(host, items, current, onPick) {
    host.replaceChildren(...items.map((label, i) => el("button", { type: "button", "aria-pressed": String(i === current), text: label, onclick: () => onPick(i) })));
  }
  function renderBuilder() {
    chips($("bands"), Kit.BANDS.map((b) => b.label + " ετών"), st.band, (i) => {
      st.band = i;
      st.tools = st.tools.filter((x) => Kit.eligibility(x.id, i, CATALOG, DATA).ok);
      renderBuilder();
    });
    chips($("ai"), ["Χωρίς AI", "AI μόνο για ιδέες", "AI για έλεγχο"], st.ai, (i) => { st.ai = i; renderBuilder(); });
    chips($("times"), Kit.TIMES.map((m) => (m ? m + " λεπτά" : "Χωρίς όριο")), st.time, (i) => { st.time = i; renderBuilder(); });
    const lock = Kit.adultAlways(st.band);
    $("ask").checked = st.ask || lock;
    $("ask").disabled = lock;
    $("askwrap").classList.toggle("lock", lock);
    $("asknote").textContent = lock ? "Ως τα 12 είναι πάντα ενεργός." : "Ο μαθητής επιβεβαιώνει ότι υπάρχει ενήλικας κοντά.";
    const aiTools = st.tools.filter((x) => tool(x.id).isAi).map((x) => name(x.id));
    $("aiwarn").textContent = st.ai === 0 && aiTools.length ? "Προσοχή: " + aiTools.join(", ") + " χρησιμοποιεί AI." : "Ο κανόνας εμφανίζεται στον μαθητή.";
    const w = Kit.personalDataWarning(st.title);
    $("piiwarn").hidden = !w;
    $("piiwarn").textContent = w ? w + " Αφαίρεσέ το για να μοιραστείς την τσάντα." : "";
    $("reviewed").textContent = "Από τον κατάλογο του aitools4kids. Επιλογή βάσει του καταλόγου: " + DATA.REVIEWED + ".";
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
      el("span", { class: "tag " + e.level, text: e.level === "blocked" ? "Δεν μπαίνει" : e.level === "warn" ? e.reason : "Εντός ηλικιακού ορίου" }),
      e.ok && e.adult ? el("span", { class: "tag", text: "Με ενήλικα" }) : null,
      tool(id).isAi ? el("span", { class: "tag", text: "Με AI" }) : null);
    const action = e.ok
      ? el("button", { type: "button", "aria-pressed": String(on), disabled: !on && full, text: on ? "Αφαίρεση" : full ? "Γέμισε η τσάντα" : "Βάλ’ το στην τσάντα", onclick: () => toggle(id) })
      : el("div", { class: "why", text: e.reason });
    return el("div", { class: "tool" + (on ? " on" : "") + (e.ok ? "" : " blk") },
      el("h3", { text: name(id) }), el("p", { text: firstSentence(tool(id).shortDescEl) }), tags, action,
      el("p", { class: "small" }, el("a", { href: "/tools/" + id + ".html", text: "Καρτέλα εργαλείου" })));
  }
  function renderTools() {
    const ids = Object.keys(DATA.PURCHASE_FREE).filter((id) => CATALOG[id] && matches(id));
    const rows = ids.map((id) => [id, Kit.eligibility(id, st.band, CATALOG, DATA)]);
    const ok = rows.filter(([, e]) => e.ok).sort((a, b) => (a[1].level === "ok" ? 0 : 1) - (b[1].level === "ok" ? 0 : 1));
    const blocked = rows.filter(([, e]) => !e.ok);
    $("tools").replaceChildren(...(ok.length ? ok.map(([id, e]) => toolCard(id, e)) : [el("p", { class: "hint", text: "Δεν βρέθηκε κατάλληλο εργαλείο. Δοκίμασε άλλη λέξη ή ηλικία." })]));
    $("blockedSum").textContent = "Δεν μπαίνουν στην τσάντα (" + blocked.length + ") και γιατί";
    $("blocked").replaceChildren(...blocked.map(([id, e]) => toolCard(id, e)));
  }
  function toggle(id) {
    const i = st.tools.findIndex((x) => x.id === id);
    if (i >= 0) st.tools.splice(i, 1);
    else if (st.tools.length < Kit.MAX_TOOLS && Kit.eligibility(id, st.band, CATALOG, DATA).ok) st.tools.push({ id, verb: 0 });
    renderBuilder();
  }
  function renderPicked() {
    if (!st.tools.length) return $("picked").replaceChildren(el("p", { class: "hint", text: "Η τσάντα είναι άδεια." }));
    $("picked").replaceChildren(el("b", { text: "Στην τσάντα (" + st.tools.length + "/" + Kit.MAX_TOOLS + ")" }), ...st.tools.map((x, i) => {
      const sel = el("select", { "aria-label": "Τι κάνει ο μαθητής στο " + name(x.id), onchange: (ev) => { x.verb = Number(ev.target.value); renderShare(); } },
        Kit.VERBS.map((v, j) => el("option", { value: String(j), selected: j === x.verb, text: v })));
      return el("div", { class: "pk" }, el("b", { text: name(x.id) }), sel,
        el("button", { type: "button", "aria-label": "Πιο πάνω", disabled: i === 0, text: "↑", onclick: () => { [st.tools[i - 1], st.tools[i]] = [st.tools[i], st.tools[i - 1]]; renderBuilder(); } }),
        el("button", { type: "button", text: "Αφαίρεση", onclick: () => toggle(x.id) }));
    }));
  }
  function kitUrl(code) { return location.origin + location.pathname + "#" + code; }
  function renderShare() {
    const box = $("share");
    const blocked = Kit.personalDataWarning(st.title);
    if (!st.tools.length || blocked) {
      box.replaceChildren(el("h2", { text: "Κοινοποίηση" }), el("p", { class: "small", text: blocked ? "Αφαίρεσε το προσωπικό στοιχείο από τον τίτλο." : "Βάλε τουλάχιστον ένα εργαλείο για να πάρεις σύνδεσμο και QR." }));
      return;
    }
    const code = Kit.encode(st, DATA);
    const link = kitUrl(code);
    const qrBox = el("div", { id: "qr" });
    try {
      const qr = window.qrcode(0, "M"); qr.addData(link); qr.make();
      qrBox.append(el("img", { src: qr.createDataURL(6, 2), alt: "QR για την τσάντα του μαθήματος" }));
    } catch (_) { qrBox.hidden = true; }
    const status = el("p", { class: "status", role: "status" });
    const copy = async (text, ok) => { try { await navigator.clipboard.writeText(text); status.textContent = ok; } catch (_) { status.textContent = "Επίλεξε και αντίγραψε τον σύνδεσμο."; } };
    box.replaceChildren(el("h2", { text: "Κοινοποίηση" }), qrBox,
      el("div", { class: "code", text: link }),
      el("div", { class: "acts" },
        el("a", { class: "btn pri", href: "#" + code, text: "Άνοιξε ως μαθητής" }),
        el("button", { type: "button", text: "Αντιγραφή συνδέσμου", onclick: () => copy(link, "Ο σύνδεσμος αντιγράφηκε.") }),
        el("button", { type: "button", text: "Οδηγίες για την τάξη", onclick: () => copy(classText(link), "Οι οδηγίες αντιγράφηκαν.") })),
      status,
      el("p", { class: "small", text: "Η τσάντα βρίσκεται μόνο μέσα στον σύνδεσμο, μετά το #. Δεν στέλνεται σε διακομιστή και δεν αποθηκεύεται." }));
  }
  function classText(link) {
    const lines = st.tools.map((x, i) => (i + 1) + ". " + Kit.VERBS[x.verb] + ": " + name(x.id));
    const rules = ["Δεν γράφω όνομα, φωτογραφία, διεύθυνση ή σχολείο.", "Δεν πατάω «Αγορά» ή «Συνδρομή».", Kit.AI_LEVELS[st.ai] + "."];
    if (st.ask || Kit.adultAlways(st.band)) rules.push("Ρωτάω ενήλικα πριν ανοίξω ένα εργαλείο.");
    if (Kit.TIMES[st.time]) rules.push("Χρόνος: " + Kit.TIMES[st.time] + " λεπτά.");
    rules.push("Αν κάτι με στενοχωρήσει, κλείνω την οθόνη και το λέω σε ενήλικα.");
    return "Τσάντα μαθήματος: " + (st.title || "Σημερινό μάθημα") + " · " + Kit.BANDS[st.band].label + " ετών\n" + lines.join("\n") + "\n\nΚανόνες:\n- " + rules.join("\n- ") + "\n\nΣύνδεσμος: " + link;
  }

  /* ---------- student ---------- */
  let kit = null, big = false, left = 0, timer = null;
  function renderStudent() {
    const s = $("student");
    s.classList.toggle("big", big);
    const rules = ["Δεν γράφω το όνομά μου", "Δεν πατάω «Αγορά»", Kit.AI_LEVELS[kit.ai]];
    if (kit.ask) rules.push("Ρωτάω ενήλικα πρώτα");
    const tiles = kit.tools.length
      ? el("div", { class: "tiles" }, kit.tools.map((x, i) => {
          const e = Kit.eligibility(x.id, kit.band, CATALOG, DATA);
          return el("button", { type: "button", class: "tile", style: "background:" + COLORS[i % COLORS.length], onclick: () => gate(x) },
            e.adult || kit.ask ? el("span", { class: "adult", text: "Με ενήλικα" }) : null,
            el("span", { class: "v", text: (i + 1) + ". " + Kit.VERBS[x.verb] }),
            el("span", { class: "n", text: name(x.id) }),
            el("span", { class: "d", text: firstSentence(tool(x.id).shortDescEl) }));
        }))
      : el("div", { class: "empty", text: "Η τσάντα είναι άδεια ή ο σύνδεσμος δεν είναι σωστός. Ζήτα από τον εκπαιδευτικό να τον ξαναστείλει." });
    const t = Kit.TIMES[kit.time];
    s.replaceChildren(
      el("div", { class: "sbar" }, el("div", { class: "in" },
        el("div", {}, el("h1", { text: kit.title || "Το σημερινό μάθημα" }), el("p", { text: "Διάλεξε ένα εργαλείο για να ξεκινήσεις." })),
        el("div", { class: "acts" },
          "speechSynthesis" in window ? el("button", { type: "button", text: "Διάβασέ το δυνατά (τοπικά)", onclick: say }) : null,
          el("button", { type: "button", "aria-pressed": String(big), text: "Μεγάλα γράμματα", onclick: () => { big = !big; renderStudent(); } }),
          el("button", { type: "button", text: "Χρειάζομαι βοήθεια", onclick: help })))),
      el("div", { class: "sbody" },
        el("div", {}, rules.map((r) => el("span", { class: "rl", text: r }))),
        t ? el("div", { class: "timer" }, el("b", { id: "tlab", text: "Χρόνος: " + t + " λεπτά" }), el("div", { class: "track" }, el("i", { id: "tbar" })), el("button", { type: "button", id: "tgo", text: "Ξεκίνα", onclick: runTimer })) : null,
        tiles,
        el("p", { class: "small", style: "margin-top:22px" }, "Δεν κρατάμε τίποτα για σένα. ", el("a", { href: "#", text: "Για ενήλικες: φτιάξε νέα τσάντα" }))));
  }
  function openDialog(children) {
    const d = $("dlg");
    d.replaceChildren(...children);
    if (typeof d.showModal === "function") d.showModal(); else d.setAttribute("open", "");
  }
  function closeDialog() { const d = $("dlg"); if (d.open) d.close ? d.close() : d.removeAttribute("open"); try { speechSynthesis.cancel(); } catch (_) {} }
  function gate(x) {
    const e = Kit.eligibility(x.id, kit.band, CATALOG, DATA);
    const checks = ["Δεν θα γράψω όνομα, φωτογραφία, διεύθυνση ή σχολείο.", "Δεν πατάω «Αγορά» ή «Συνδρομή». Αν μου ζητηθεί, ρωτάω ενήλικα."];
    if (tool(x.id).isAi) checks.push("Το AI κάνει λάθη. Θα ελέγξω ό,τι μου πει.");
    checks.push("Αν δω κάτι που με στενοχωρεί, κλείνω την οθόνη και το λέω.");
    if (e.adult || kit.ask) checks.push(Kit.needsAccount(tool(x.id)) ? "Ένας ενήλικας θα με συνδέσει στον λογαριασμό." : "Ένας ενήλικας είναι δίπλα μου.");
    const go = el("button", { type: "button", class: "btn pri go", disabled: true, text: "Άνοιξε το " + name(x.id), onclick: () => { if (!go.disabled) window.open(url(x.id), "_blank", "noopener,noreferrer"); } });
    const boxes = checks.map((c) => el("input", { type: "checkbox" }));
    boxes.forEach((b) => b.addEventListener("change", () => go.disabled = !boxes.every((y) => y.checked)));
    openDialog([el("h2", { id: "dlgTitle", text: Kit.VERBS[x.verb] + ": " + name(x.id) }), el("p", { text: "Πριν φύγεις από τη σελίδα, τσέκαρε:" }),
      ...checks.map((c, i) => el("label", { class: "chk" }, boxes[i], c)), go,
      el("p", { class: "small", text: "Ανοίγει ο επίσημος ιστότοπος σε νέα καρτέλα." }),
      el("button", { type: "button", style: "width:100%", text: "Πίσω", onclick: closeDialog })]);
  }
  function help() {
    openDialog([el("h2", { id: "dlgTitle", text: "Δείξε αυτό σε έναν ενήλικα" }), el("div", { class: "helpcard", text: "Χρειάζομαι βοήθεια με την τσάντα του μαθήματος." }),
      el("p", { text: "Αν είδες κάτι που σε τρόμαξε ή σε στενοχώρησε, κλείσε την οθόνη και πες το σε γονιό ή εκπαιδευτικό. Δεν έκανες κάτι λάθος." }),
      el("p", { text: "Δωρεάν, όλο το 24ωρο: 1056 ή 116 111 (Το Χαμόγελο του Παιδιού). Σε άμεσο κίνδυνο: 112." }),
      el("button", { type: "button", class: "pri go", text: "Εντάξει", onclick: closeDialog })]);
  }
  function say() {
    try {
      speechSynthesis.cancel();
      const text = (kit.title || "Το σημερινό μάθημα") + ". Διάλεξε ένα εργαλείο. " + kit.tools.map((x, i) => (i + 1) + ". " + Kit.VERBS[x.verb] + ": " + name(x.id) + ".").join(" ") + " Θυμήσου: δεν γράφω το όνομά μου.";
      const voice = speechSynthesis.getVoices().find(v => v.localService && /^el(?:-|$)/i.test(v.lang));
      if (!voice) { openDialog([el("h2", { id: "dlgTitle", text: "Η τοπική ελληνική φωνή δεν είναι διαθέσιμη" }), el("button", { type: "button", text: "Πίσω", onclick: closeDialog })]); return; }
      const u = new SpeechSynthesisUtterance(text); u.voice = voice; u.lang = "el-GR"; u.rate = 0.95; speechSynthesis.speak(u);
    } catch (_) {}
  }
  function runTimer() {
    const total = Kit.TIMES[kit.time] * 60;
    if (timer) { clearInterval(timer); timer = null; $("tgo").textContent = "Συνέχισε"; return; }
    if (!left) left = total;
    $("tgo").textContent = "Παύση";
    timer = setInterval(() => {
      left -= 1;
      $("tlab").textContent = left > 0 ? "Απομένουν " + Math.floor(left / 60) + ":" + String(left % 60).padStart(2, "0") : "Τέλος χρόνου. Κάνε ένα διάλειμμα.";
      $("tbar").style.width = (left / total) * 100 + "%";
      if (left <= 0) { clearInterval(timer); timer = null; left = 0; $("tgo").textContent = "Ξανά"; }
    }, 1000);
  }

  /* ---------- routing ---------- */
  function route() {
    closeDialog();
    if (timer) { clearInterval(timer); timer = null; } left = 0;
    const h = location.hash.slice(1);
    if (h.startsWith("kit-")) {
      kit = Kit.decode(h, CATALOG, DATA) || { band: 1, ask: true, ai: 0, time: 0, title: "", tools: [] };
      $("builder").hidden = true; $("student").hidden = false;
      renderStudent(); scrollTo(0, 0);
    } else {
      $("student").hidden = true; $("builder").hidden = false;
      renderBuilder();
    }
  }
  $("title").addEventListener("input", (e) => { st.title = e.target.value; const w = Kit.personalDataWarning(st.title); $("piiwarn").hidden = !w; $("piiwarn").textContent = w ? w + " Αφαίρεσέ το για να μοιραστείς την τσάντα." : ""; renderShare(); });
  $("q").addEventListener("input", (e) => { st.q = e.target.value; renderTools(); });
  $("ask").addEventListener("change", (e) => { st.ask = e.target.checked; renderShare(); });
  window.addEventListener("hashchange", route);
  route();
})();
