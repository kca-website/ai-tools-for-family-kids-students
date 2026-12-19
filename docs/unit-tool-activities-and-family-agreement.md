# Unit activities and family discussion aid — 2026-12-19

## Curriculum alignment
Study suggestions have three distinct levels:
- **Unit activity**: exact subject, grade and official selectable unit label found in the repository's 2026–27 runtime-grounding inventory, plus a manually authored practice instruction and a relevant official tool URL. This is a pedagogical recommendation, not IEP endorsement or evidence that the whole unit is covered. No numeric score is fabricated.
- **Subject suggestion**: a generic tool for a subject, not a unit-level match.
- **Study suggestion**: a generic tool for an activity, not a curriculum match.

Initial curated scope: 29 exact secondary-education unit labels, GeoGebra and PhET, for mathematics, physics and chemistry. The activity appears as soon as the student selects a verified official unit, without an AI call; free text, attached notes, and non-matching school contexts do not receive a unit activity. Each URL identifies the actual provider functionality or activity rather than a home page. The age recommendation uses the stricter catalogue minimum and guide recommendation; known high/unacceptable risk, adult-preparation and school-only tools are excluded from the generated study picks. Not having an independent rating is not a safety certification.

Official tool evidence checked on 2026-12-19: GeoGebra Graphing Calculator and Calculator Suite; PhET's official simulation pages for Ohm's law, circuit construction, bending light, pendulum, atomic structure, chemical equation balancing, states of matter, pH, force and motion, and energy skate park. The exact URLs are recorded in the source records. This check is not a hands-on test of every simulation or every feature.

To extend: add a specific row to `UNIT_ACTIVITIES` in `study-tool-picks.js`; confirm the exact label in `secondary-grounding-availability-2026-2027.js`; check the provider's feature; describe one concrete task in both languages; run `node tests/study-tool-picks-smoke.mjs`. For catalogue edits regenerate with `node scripts/study-tool-picks/build.cjs`.

## Family agreement
The tool on `ai-gia-goneis.html` builds a bilingual agreement from four preset choices. It processes no personal text, stores no answers, sends no requests, and uses no AI API. The page itself retains its existing site-wide scripts. The clipboard action occurs only at the parent's request. The agreement does not grant permission to bypass provider age limits, and it is not legal advice. Test all 120 combinations with `node tests/family-ai-agreement-smoke.mjs`.
