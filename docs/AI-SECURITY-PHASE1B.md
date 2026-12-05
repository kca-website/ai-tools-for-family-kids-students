# Phase 1B — privacy and AI disclosure release gates

The active text-routing configuration is the existing GET /api/tutor-assistant endpoint, based on getAiStatus() in ai-provider-router.js. The image provider and optional Puter are not represented by the text status. No secrets are added. The public build normalizes only the exact old site-owned AI Help provider sentence in external-tool sheets; no claims about those external services are changed.

CSP enforcement now includes base-uri and frame-ancestors only. Full script-src enforcement and removal of inline scripts/handlers need real browser testing, including schoolbook readers, PDF, motion, audio, Puter, EN/EL, error reports and teacher tools. Existing Report-Only remains.

## Privacy record to confirm before production
Article 13 GDPR requires purpose, lawful basis, retention or criteria, recipients and applicable transfer safeguards. These are proposed decisions, NOT verified facts or a compliance certification:
- Hosting/security/rate limits: assess Art. 6(1)(f) necessity and balancing, especially for children; obtain actual Vercel log retention and configured Redis region/DPA if enabled.
- Optional AI service: determine applicable lawful basis (including whether Art. 6(1)(b) is genuinely necessary and applicable to the service, or another basis); confirm provider tier, retention, training opt-outs, sub-processors and transfer safeguards for Cloudflare, Groq, Google, and Puter. Clicking a feature is not proof of GDPR consent.
- Analytics and quality feedback: establish whether personal data is processed and the applicable legal basis/ePrivacy requirements. The documented 24h visitor identifier is not all-event retention.
- Error reports: proposed Art. 6(1)(f) for responding/improving site; confirm retention in project mailbox, FormSubmit and reCAPTCHA. FormSubmit.co documentation is not proof of DPA or transfer mechanism. Replace or disable the form if adequate terms cannot be established.
- Local storage: document each actual key and expiry; review necessity and ePrivacy.
- Contact: confirm a dedicated, operational privacy email; do not invent or publish the obfuscated recipient without owner approval.
- Transfers: verify contractual entities, DPA, EU-US DPF participation where relevant, SCCs and transfer assessment as applicable. Never state all providers have EU storage or zero retention without account-level evidence.
- Consider a DPIA screening given the audience and AI processing. Review with competent privacy adviser before publishing any definitive legal compliance claim.

Sources: https://eur-lex.europa.eu/eli/reg/2016/679/oj ; https://formsubmit.co/documentation ; https://vercel.com/docs/analytics/privacy-policy ; https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP

Offline benchmark limits adjusted in its child process only, so 64 mock requests no longer hit the default per-minute IP quota; no production bypass.

No new paid services, environment secrets or deployment changes. Existing provider order remains unchanged.
