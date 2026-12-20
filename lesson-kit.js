/* Lesson Kit ("Τσάντα Μαθήματος"): an adult picks up to 6 vetted, purchase-free tools for an age band;
 * the student opens one short link or QR and sees only those tools.
 * Pure logic, no network, no storage. The whole kit lives in the URL fragment (#kit-...),
 * which browsers never send to the server.
 * Eligibility mirrors catalogueFacts()/matchesAge() in tools/index.html; keep them in step.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.AITOOLSKIDS_LESSON_KIT = api;
})(typeof window !== "undefined" ? window : null, function () {
  "use strict";

  const BANDS = Object.freeze([
    { id: 0, label: "4–6", lo: 4, hi: 6 },
    { id: 1, label: "6–9", lo: 6, hi: 9 },
    { id: 2, label: "9–12", lo: 9, hi: 12 },
    { id: 3, label: "12–15", lo: 12, hi: 15 },
    { id: 4, label: "15–18", lo: 15, hi: 17 }
  ]);
  const VERBS = Object.freeze(["Εξερεύνησε", "Εξασκήσου", "Δημιούργησε", "Διάβασε", "Έλεγξε", "Ψάξε"]);
  const AI_LEVELS = Object.freeze([
    "Σήμερα δουλεύω χωρίς AI",
    "Το AI μου δίνει ιδέες, όχι απαντήσεις",
    "Πρώτα δουλεύω μόνος μου, μετά ελέγχω με AI"
  ]);
  const TIMES = Object.freeze([0, 10, 20, 30]);
  const MAX_TOOLS = 6;
  const MAX_TITLE = 40;

  // Up to age 12 an adult is always beside the child (site policy: preschool adult-operated, primary supervised).
  const adultAlways = (band) => band <= 2;

  function minimumAge(t) {
    const values = [t && t.minAge, t && t.guideMinAge].filter(Number.isFinite);
    return values.length ? Math.max(...values) : null;
  }
  function needsAccount(t) {
    const text = String((t && t.nutritionFacts && t.nutritionFacts.accountEn) || "");
    return /\baccount\b/i.test(text) && !/without|^no account|no separate|optional/i.test(text);
  }

  /** @returns {{ok:boolean, level:'ok'|'warn'|'blocked', reason:string, adult:boolean}} */
  function eligibility(id, band, tools, data) {
    const t = tools && tools[id];
    const b = BANDS[band];
    const no = (reason) => ({ ok: false, level: "blocked", reason, adult: true });
    if (!t || !b) return no("Δεν υπάρχει στον κατάλογο");
    if (t.pending === true || id === "eduai-digital-tutoring") return no("Δεν διατίθεται ακόμη");
    const risk = (t.independentSafety && t.independentSafety.rating) || "unknown";
    const min = minimumAge(t);
    if (t.minorRecommendation === "adult_preparation_only" || risk === "high" || risk === "unacceptable" || (min !== null && min >= 18)) return no("Μόνο για ενήλικες ή προετοιμασία από ενήλικα");
    if (t.schoolOnly === true || /school.managed|teacher.managed|educator account|teacher invitation|school microsoft|school access/i.test(String(t.nutritionFacts?.accountEn || '') + ' ' + String(t.ageAccessEn || ''))) return no("Μόνο μέσω σχολικού λογαριασμού");
    if (min === null) return no("Δεν έχει ηλικιακή αξιολόγηση");
    if (!data || data.PURCHASE_FREE[id] !== true) return no(data && data.PURCHASE_FREE[id] === false ? "Έχει αγορές, συνδρομή ή διαφημίσεις" : "Δεν έχει ελεγχθεί για αγορές");
    if (!data.CODES[id]) return no("Δεν έχει κωδικό τσάντας");
    if (id === "khan-academy-kids" && b.hi > 8) return no("Για ηλικίες έως 8");
    if (min > b.lo) return no(`Για ηλικίες ${min}+`);
    const adult = adultAlways(band) || needsAccount(t) || risk === "unknown";

    return { ok: true, level: "ok", reason: "Εντός ηλικιακού ορίου", adult };
  }

  // Same on-device personal-data heuristics used before sharing; titles must not identify a child.
  function personalDataWarning(text) {
    const s = String(text || "");
    if (/\S+@\S+\.\S+/.test(s)) return "Μοιάζει με email.";
    if (/(\+?30)?(69|2\d)\d{8}/.test(s.replace(/[\s.()-]/g, ""))) return "Μοιάζει με αριθμό τηλεφώνου.";
    if (/\d{6,}/.test(s)) return "Περιέχει μεγάλο αριθμό (ΑΜΚΑ ή αριθμό μητρώου;).";
    if (/@\w{2,}/.test(s)) return "Μοιάζει με όνομα χρήστη.";
    return "";
  }

  const utf8 = (s) => (typeof TextEncoder !== "undefined" ? new TextEncoder().encode(s) : Buffer.from(s, "utf8"));
  function fromUtf8(bytes) {
    if (typeof TextDecoder !== "undefined") return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    const s = Buffer.from(bytes).toString("utf8");
    if (s.includes("\uFFFD")) throw new Error("bad utf8");
    return s;
  }

  /** kit = {band, ask, ai, time, title, tools:[{id, verb}]} -> "kit-..." (ASCII letters, digits, hyphens only) */
  function encode(kit, data) {
    const rules = (kit.ask ? 1 : 0) | ((kit.time & 3) << 1) | ((kit.ai & 3) << 3);
    const tools = (kit.tools || []).slice(0, MAX_TOOLS).map((x) => data.CODES[x.id] + String(x.verb | 0)).join("");
    const title = String(kit.title || "").trim().slice(0, MAX_TITLE);
    const hex = Array.from(utf8(title)).map((b) => b.toString(16).padStart(2, "0")).join("");
    return "kit-" + kit.band + rules.toString(36) + "-" + tools + (hex ? "-" + hex : "");
  }

  /** Re-validates everything: a hand-edited code can never add an ineligible tool or a personal title. */
  function decode(code, tools, data) {
    const m = /^kit-([0-4])([0-9a-n])-((?:[a-z]{2}[0-5])*)(?:-((?:[0-9a-f]{2})*))?$/.exec(String(code || ""));
    if (!m) return null;
    const band = Number(m[1]);
    const rules = parseInt(m[2], 36);
    const byCode = Object.fromEntries(Object.entries(data.CODES).map(([id, c]) => [c, id]));
    const picked = [];
    for (let i = 0; i < m[3].length && picked.length < MAX_TOOLS; i += 3) {
      const id = byCode[m[3].slice(i, i + 2)];
      if (id && !picked.some((x) => x.id === id) && eligibility(id, band, tools, data).ok) picked.push({ id, verb: Number(m[3][i + 2]) });
    }
    let title = "";
    if (m[4]) {
      try { title = fromUtf8(Uint8Array.from(m[4].match(/../g).map((h) => parseInt(h, 16)))).slice(0, MAX_TITLE); } catch (_) { title = ""; }
    }
    if (personalDataWarning(title)) title = "";
    return {
      band,
      ask: adultAlways(band) || !!(rules & 1),
      time: Math.min(3, (rules >> 1) & 3),
      ai: Math.min(2, (rules >> 3) & 3),
      title,
      tools: picked
    };
  }

  return Object.freeze({ BANDS, VERBS, AI_LEVELS, TIMES, MAX_TOOLS, MAX_TITLE, adultAlways, minimumAge, needsAccount, eligibility, personalDataWarning, encode, decode });
});
