# Quality center — deployment checklist

- Feedback is optional, structured, and stored as private Blob objects. The existing adult report form handles detailed emails.
- Configure a **private** EU-region Vercel Blob store linked to this project, and set QUALITY_ADMIN_KEY to a randomly generated secret of at least 32 characters in Vercel. Do not commit credentials. Preview and production records use separate prefixes. A missing store/key fails closed.
- The API reuses the existing audit function slot via ?quality=1, because standalone Vercel Hobby projects have a 12-function limit.
- Test: node --test tests/quality-feedback.test.cjs; node scripts/build-public-site.mjs --check; browser smoke test every feature; verify private Blob write and unauthenticated list denial before release.
- Admin: /quality-center.html. The password stays only in page memory during a request; no storage or public data.
- Rate limits are best effort per function instance; configure a Vercel firewall rule for distributed abuse protection before public release. Review monthly storage quotas.
- Monthly filtering and CSV export are implemented. Delete private records older than 90 days in the Vercel storage dashboard (manual until scheduled retention is set up). Email reports remain separate; weekly email digest and automatic deletion are not yet implemented.
- Browser automatic error monitoring covers only selected same-origin HTTP 429/5xx on browsers exposing PerformanceResourceTiming.responseStatus. No prompt/body/error message is sent. No AI provider is called.

Storage provisioning attempt: Vercel returned HTTP 403 (connector lacks create permission). Do not merge until the owner creates and connects the private store, sets admin key, checks rate-limit and retention, and validates actual writes in preview. The API's HTTP adapter requires live compatibility testing.
