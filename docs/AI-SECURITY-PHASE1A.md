# AI Security phase 1A — rollout checklist (2026-12-05)

**Not a production release.** This patch adds a shared guard to all seven AI POST endpoints, including the Creation Missions path via tutor-assistant. No new service is provisioned. Do not merge before the checks below.

- Production POST requires an exact canonical Origin and application/json. Origin is forgeable outside browsers; this is not authentication. Preview allows its actual Vercel URLs; localhost is development-only.
- Request byte caps preserve existing per-field limits and are measured as UTF-8. Vercel has already parsed the body; WAF-level limits are still needed.
- Local in-memory limits are best effort only. Serverless instances and functions do NOT share them. For distributed limits, configure an approved EU-region Redis REST store with UPSTASH_REDIS_REST_URL, UPSTASH_REDIS_REST_TOKEN and a random AI_RATE_LIMIT_SECRET (at least 32 characters). Set AI_RATE_LIMIT_REQUIRED=1 only after validating the store in preview. The guard then fails closed on missing/unavailable storage. Do not commit secrets. Do not provision any new paid service without owner approval.
- Default limits (configurable positive integers): AI_API_IP_PER_MINUTE=60, AI_API_GLOBAL_PER_MINUTE=240, AI_API_GLOBAL_DAILY_LIMIT=3000, AI_API_GLOBAL_MONTHLY_LIMIT=30000, AI_API_IMAGE_PER_MINUTE=8. All windows are fixed; day/month UTC. These count admitted POST requests, including cache hits and invalid downstream requests, NOT provider calls, tokens, or euros. One request may trigger multiple fallback/repair attempts. The real monetary cap requires provider-specific quota/billing settings and per-attempt budgets. AI_API_DISABLED=1 stops all guarded POSTs; AI_PROVIDER_ORDER can remove Gemini from text routing.
- Rate-limit IP keys are HMAC-pseudonymised and expire at the minute boundary; global counters contain no IP, expire at window boundary. No prompts stored by guard. Redis processor/DPA and retention must be assessed before activation. Do not claim anonymous data or zero processing.
- Existing provider fallback, source grounding, role/task response formats and GET status are retained. User-supplied grade, subject, topic, character and context are not system instructions. Scope instructions are not a complete prompt-injection defense.

## Before merge
1. Run node --test tests/ai-request-security.test.cjs and existing tutor, source-grounding, teacher, preschool, creation, and provider-router tests. Check canonical and preview origins in real browser; confirm school shared-IP use and error UI.
2. Run staging requests with mocked providers; verify rejection before provider access; exercise Redis concurrency, expiry, failure, and multi-instance quotas. Do not use production for load tests.
3. Verify Vercel firewall access and configure path-specific rate limiting/abuse defense if available without unexpected costs. Configure and verify provider billing quotas, including image API, with owner.
4. CSP: deploy only safe baseline directives after verifying all existing pages; inventory inline handlers and external resources before strict enforcement. Existing Report-Only remains unchanged in phase 1A.
5. Verify actual active providers, data retention and international transfer safeguards; review EL/EN privacy, FormSubmit disclosure, functioning contact email and optional Redis before enabling. No invented retention or GDPR compliance claim.
6. Confirm production canary for all legitimate flows, fallback, 429/503 and source grounding before merge/deploy. No production changes in this branch.
