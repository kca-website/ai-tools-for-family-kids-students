/* Lesson Kit editorial data. Reviewed 2026-12-20 against the cost/account text already in data.js.
 *
 * PURCHASE_FREE: only tools where the recommended route has no subscription, in-app purchase,
 * paid upgrade prompt or ads. Any tool NOT listed with `true` is treated as unverified and can
 * never enter a student kit ("unknown never means safe"). Re-check when the catalogue is re-audited.
 *
 * CODES: two-character share codes. APPEND ONLY. Never reuse or change a code, otherwise kits
 * already printed as QR codes would open different tools.
 */
(function (root) {
  "use strict";
  const REVIEWED = "2026-12-20";
  const PURCHASE_FREE = {
    "phet": true, "geogebra": true, "desmos": true, "scratch": true, "tux-paint": true,
    "autodraw": true, "chrome-music-lab": true, "teachable-machine": true, "stellarium": true,
    "google-earth": true, "google-arts-culture": true, "khan-academy-kids": true,
    "reading-coach": true, "avogadro": true, "digital-tutoring": true, "codeai": true, "google-lens": true,
    // Explicitly excluded: ads, paid tiers, paid certificates/storage or paywalled content in the route.
    "anki": false, "duolingo": false, "quizlet": false, "photomath": false, "wolfram-alpha": false,
    "deepl": false, "notebooklm": false, "canva-magic": false, "copilot": false, "grammarly": false,
    "elsa-speak": false, "erla": false, "symbolab": false, "replit-ai": false, "github-copilot": false,
    "miro-ai": false, "mindmup": false, "zotero": false, "elements-of-ai": false, "google-scholar": false,
    "claude-academy": false
  };
  const CODES = {
    "phet": "ph", "geogebra": "gg", "desmos": "ds", "scratch": "sc", "tux-paint": "tp",
    "autodraw": "ad", "chrome-music-lab": "cm", "teachable-machine": "tm", "stellarium": "st",
    "google-earth": "ge", "google-arts-culture": "ga", "khan-academy-kids": "kk",
    "reading-coach": "rc", "avogadro": "av", "digital-tutoring": "dt", "codeai": "ca", "google-lens": "gl"
  };
  const data = Object.freeze({ REVIEWED, PURCHASE_FREE: Object.freeze(PURCHASE_FREE), CODES: Object.freeze(CODES) });
  if (typeof module === "object" && module.exports) module.exports = data;
  if (root) root.AITOOLSKIDS_LESSON_KIT_DATA = data;
})(typeof window !== "undefined" ? window : null);
