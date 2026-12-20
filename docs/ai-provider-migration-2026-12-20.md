# Gemini migration pilot — 20 December 2026

**Draft only. Not a production deployment or legal conclusion.**

## Design
- Gemini is disabled by default even if it is in an environment/provider order. Explicit approval requires the server-side AI_GEMINI_ENABLED=approved flag plus credentials; do not set it until the provider confirms eligibility in writing.
- The dedicated schoolbook OCR adapter tries Cloudflare Workers AI then Groq vision, never Gemini, and makes no network call unless SCHOOLBOOK_VISION_FREE_PROVIDERS explicitly allowlists a provider after its actual account is verified to have no chargeable overage. This flag is an operator assertion, not a way to enforce third-party billing. Re-check if the provider plan changes. Only official book images from the existing trusted fetch path are submitted. Known exact corrections remain keyed by hash. New OCR cache namespace prevents reuse of previous unverified transcriptions.
- The adapter only accepts a complete JSON response with the required figure ID. A malformed response can fall back; a safety refusal is not retried. A second OCR pass is not proof of factual accuracy.
- The one-image-at-a-time pilot changes latency and rejects uncorrected GIFs and images over 3.75 MB. Measure real lessons before releasing. If unavailable, use independently curated and verified text, or explicitly mark missing source material rather than presenting guessed OCR.
- The local WebGPU experiment is outside the public-file manifest: fixed synthetic prompt, explicit initial download, no student text or API keys. Initial third-party download does expose normal connection metadata. Model accuracy, accessibility, device compatibility, download size, dependencies and safety are not validated.

## Evidence and open items
- Google Gemini API terms: https://ai.google.dev/gemini-api/terms — age-related eligibility including likely under-18 visitors applies at API-client level; paid use rules for EEA are separate. Do not equate paid data handling with age permission.
- Cloudflare model: https://developers.cloudflare.com/workers-ai/models/qwen3.8-27b/ ; API: https://developers.cloudflare.com/workers-ai/configuration/open-ai-compatibility/ ; pricing: https://developers.cloudflare.com/workers-ai/platform/pricing/ . Verify current availability, image request and response shape, billing/quota, data retention and applicable contractual terms for child-facing customers.
- Groq vision: https://console.groq.com/docs/vision ; terms: https://groq.com/terms-of-use ; data controls: https://console.groq.com/docs/your-data . Verify customer-app terms, actual retention setting, subprocessors, international transfer and DPA; do not conflate direct accounts with customer application users.
- WebLLM: https://webllm.mlc.ai/ . Test on actual school devices before inclusion.
- No Cloudflare subscription/AI metadata access was granted by the connector despite repeated reconnects. No real inference was performed and no billing settings were changed.
- Greek/EU child privacy rules and legal basis must be reviewed separately. Update disclosures to accurately describe actual deployed providers and purposes; do not conceal ongoing processing.
 
## Tests and release gate
- `node --test tests/schoolbook-vision.test.cjs` — six mocked tests pass.
- `node tests/gemini-fallback.mjs` — passes with mock provider responses, including opt-in control.
- Audio-provider-fallback test now explicitly covers both disabled and approved routing and passed locally. The first PR CI failure was caused by the old test expecting implicit Gemini fallback; it was corrected without weakening the assertion. Router smoke reached nested grounding test imports in the partial checkout; full repo suite still required.
- `node scripts/benchmark-schoolbook-vision.cjs` — dry run discovers three synthetic fixtures, no API usage.
- Only after verifying a hard free-only plan and available quota, set SCHOOLBOOK_VISION_FREE_PROVIDERS for that provider in the test shell (not in production); then run: `node scripts/benchmark-schoolbook-vision.cjs --run cloudflare` and equivalent groq. Do not run if any possible charge remains. No student data. Review exact text and spatial associations, record timing and unexpected costs. Expand to official public schoolbook formulas, Greek tables, figures, timelines and GIFs. Check end-to-end teacher and student flows and time limits. Full CI, provider contractual review and privacy disclosure before deployment. 
- Serve experiments/local-ai using a local HTTP server on localhost for an administrator-only browser test. No public deploy.

## Draft support question (not sent)
Google: We operate an educational site used by students under 18, parents and educators in Greece. Does the Gemini API eligibility restriction on clients likely to be accessed by minors also prohibit a strictly adult-authenticated feature of this site, or a separately isolated server-only workflow that transcribes only publicly available official textbook images, with no student prompts or personal data? Does a paid EEA API client change that restriction? What written contractual pathway, if any, allows these uses?
Cloudflare and Groq: Can a customer operate an educational application accessible to under-18 end users via your inference API, and under which specific terms, privacy controls, DPA and international data transfer conditions? Can we configure zero retention and enforce a hard free-tier budget?

## Free plan evidence (20 December 2026)
- Cloudflare publishes 10,000 free neurons/day; Workers Free stops at the limit, but Workers Paid bills overage. The account tier remains unconfirmed.
- Groq publishes Qwen preview free limits of 10 requests/minute, 100 requests/day, 8,000 tokens/minute and 200,000 tokens/day; organization limits may differ. The exact account plan remains unconfirmed.
