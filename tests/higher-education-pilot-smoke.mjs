import { chromium } from 'playwright';
import assert from 'node:assert/strict';

const BASE = 'http://127.0.0.1:4173';
const browser = await chromium.launch({ headless: true });

try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.addInitScript(() => {
    window.__printCalls = 0;
    window.print = () => { window.__printCalls += 1; };
  });
  const errors = [];
  const failed = [];
  let lastAiPayload = null;
  let aiRequestCount = 0;

  page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
  page.on('console', (msg) => {
    if (msg.type() !== 'error') return;
    const text = msg.text();
    if (/Failed to load resource/i.test(text)) return;
    errors.push(`console: ${text}`);
  });
  page.on('response', (response) => {
    if (response.status() >= 400 && new URL(response.url()).origin === BASE) {
      failed.push(`${response.status()} ${response.url()}`);
    }
  });

  await page.route('**/api/teacher-assistant', async (route) => {
    const request = route.request();
    aiRequestCount += 1;
    lastAiPayload = JSON.parse(request.postData() || '{}');
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        text: '## Πλάνο μελέτης\n\n**Στόχος:** Κατανόηση\n\n- Βήμα 1\n- Βήμα 2\n\n| Στάδιο | Ενέργεια |\n|---|---|\n| 1 | Μελέτη |',
        model: 'gpt-oss-120b'
      }),
    });
  });

  await page.goto(`${BASE}/higher-education-pilot.html`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForFunction(() => document.querySelectorAll('#heInstitution option').length >= 5);

  assert.equal(await page.locator('meta[name="robots"]').getAttribute('content'), 'noindex,nofollow');
  assert.ok((await page.locator('#heInstitution option').count()) >= 5, 'pilot institutions missing');
  assert.ok((await page.locator('#heCourse option').count()) >= 1, 'initial course list missing');
  assert.equal(await page.locator('#heTask').count(), 0, 'duplicate top-level goal selector must not exist');


  // Legacy aliases still resolve to current institutions.
  await page.locator('#heSearch').fill('ΤΕΙ Κρήτης');
  await page.waitForTimeout(80);
  assert.equal(await page.locator('#heInstitution').inputValue(), 'hmu');
  assert.equal(await page.locator('#heDepartment').inputValue(), 'hmu-ece');
  assert.match(await page.locator('#heSearchHint').innerText(), /σημερινή οντότητα/i);

  await page.locator('#heSearch').fill('ΤΕΙ Αθήνας');
  await page.waitForTimeout(80);
  assert.equal(await page.locator('#heInstitution').inputValue(), 'uniwa');
  assert.equal(await page.locator('#heDepartment').inputValue(), 'uniwa-ice');

  // Patras Biology structured flow.
  await page.locator('#heSearch').fill('Βιολογία Πατρών');
  await page.waitForTimeout(80);
  assert.equal(await page.locator('#heInstitution').inputValue(), 'upatras');
  assert.equal(await page.locator('#heDepartment').inputValue(), 'upatras-biology');
  assert.equal(await page.locator('#heYear').inputValue(), '1');
  assert.equal(await page.locator('#heSemester').inputValue(), '1');
  assert.equal(await page.locator('#heCourse option').count(), 4, 'semester 1 must expose four required courses');
  assert.match(await page.locator('#heCourse option').first().innerText(), /ΒΙΟ_ΒΚΔ/);
  const syllabusDetails = page.locator('#heSyllabus details');
  assert.equal(await syllabusDetails.getAttribute('open'), null, 'verified topics must be collapsed by default');
  assert.match(await page.locator('#heSyllabus summary').innerText(), /επαληθευμένες θεματικές/i);
  assert.match(await page.locator('#heSyllabus summary').innerText(), /Περίγραμμα 2021-2022/i);
  await page.locator('#heSyllabus summary').click();
  assert.notEqual(await syllabusDetails.getAttribute('open'), null, 'syllabus summary did not expand');
  assert.match(await page.locator('#heSyllabus').innerText(), /Source-locked/i);
  await page.locator('#heSyllabus summary').click();
  assert.equal(await syllabusDetails.getAttribute('open'), null, 'syllabus summary did not collapse');

  // Verified Biostatistics course passes official topics to AI and rich output renders correctly.
  await page.selectOption('#heCourse', '1');
  assert.equal(await page.locator('#heToolsDetails').getAttribute('open'), null, 'specialized tools must be collapsed by default');
  assert.match(await page.locator('#heToolsSummary').innerText(), /Μαθηματικά \/ Στατιστική/i);
  await page.locator('#heToolsDetails > summary').click();
  assert.match(await page.locator('#heResult').innerText(), /Wolfram Alpha/);
  assert.match(await page.locator('#heResult').innerText(), /Γιατί εδώ:/);
  await page.locator('#heToolsDetails > summary').click();
  assert.equal(await page.locator('#heToolsDetails').getAttribute('open'), null, 'specialized tools did not collapse');
  assert.equal(await page.locator('#heSyllabus details').getAttribute('open'), null, 'course-change syllabus must remain collapsed by default');
  await page.locator('#heSyllabus summary').click();
  assert.match(await page.locator('#heSyllabus').innerText(), /Συσχέτιση και παλινδρόμηση/i);
  const beforeAiUrl = page.url();
  await page.locator('[data-he-action="study-plan"]').click();
  await page.locator('#heAiInput').fill('Θέλω να οργανώσω τη μελέτη μου στη Βιοστατιστική');
  // Source-locked AI: a book excerpt with title and chapter/pages is required first.
  const SOURCE_NAME = 'Βιοστατιστική — Κεφ. 5, σελ. 101-110';
  const SOURCE_TEXT = 'Συσχέτιση και παλινδρόμηση: ο συντελεστής συσχέτισης r μετρά τη γραμμική σχέση δύο μεταβλητών.';
  await page.evaluate(() => { const d = document.querySelector('.he-source-fields'); if (d) d.open = true; });
  await page.locator('#heSourceName').fill(SOURCE_NAME);
  await page.locator('#heSourceText').fill(SOURCE_TEXT);
  const beforeStudy = aiRequestCount;
  await page.locator('#heAiGroq').click();
  await page.waitForTimeout(100);
  assert.equal(aiRequestCount, beforeStudy + 1, 'verified Biostatistics request was not sent');
  assert.equal(page.url(), beforeAiUrl, 'inline AI must not navigate away');
  assert.match(await page.locator('#heAiOutput h3').innerText(), /Πλάνο μελέτης/);
  assert.equal((await page.locator('#heAiOutput').innerText()).includes('**'), false, 'raw bold markdown leaked');
  assert.equal((await page.locator('#heAiOutput').innerText()).includes('##'), false, 'raw heading markdown leaked');
  assert.equal(await page.locator('#heAiOutput strong').count(), 1);
  assert.ok((await page.locator('#heAiOutput li').count()) >= 2);
  assert.equal(await page.locator('#heAiOutput .he-md-table').count(), 1);
  assert.equal(await page.locator('#hePrintActions').evaluate((el) => el.classList.contains('visible')), true, 'print/PDF action must appear after AI output');
  assert.match(await page.locator('#hePrintAi').innerText(), /Εκτύπωση \/ PDF/);
  await page.locator('#hePrintAi').click();
  assert.equal(await page.evaluate(() => window.__printCalls), 1, 'print action did not call window.print');
  assert.match(await page.locator('#hePrintArea').innerText(), /Γενικά Μαθηματικά - Βιοστατιστική/);
  assert.match(await page.locator('#hePrintArea').innerText(), /1ο έτος/);
  assert.match(await page.locator('#hePrintArea').innerText(), /1ο εξάμηνο/);
  assert.match(await page.locator('#hePrintArea').innerText(), /Πλάνο μελέτης/);
  assert.match(await page.locator('#hePrintArea').innerText(), /Βήμα 1/);
  assert.equal(lastAiPayload.audience, 'university_student');
  assert.equal(lastAiPayload.documentText, SOURCE_TEXT, 'the pasted book excerpt must be sent as the document context');
  assert.equal(lastAiPayload.documentName, SOURCE_NAME, 'the excerpt title/pages must be sent as the document name');
  assert.match(lastAiPayload.system, /μόνο από το διαθέσιμο απόσπασμα συγγράμματος/);
  // Source-locked prompt: course is context; the excerpt (documentText) is the only evidence.
  assert.match(lastAiPayload.prompt, /Μάθημα: Γενικά Μαθηματικά - Βιοστατιστική/);
  assert.match(lastAiPayload.prompt, /Θέλω να οργανώσω τη μελέτη μου στη Βιοστατιστική/);

  // Neurobiology must use the official topic whitelist.
  await page.selectOption('#heYear', '4');
  await page.selectOption('#heSemester', '7');
  const neuroOption = page.locator('#heCourse option').filter({ hasText: 'Νευροβιολογία' });
  const neuroValue = await neuroOption.getAttribute('value');
  assert.ok(neuroValue, 'Neurobiology option missing from semester 7');
  await page.selectOption('#heCourse', neuroValue);
  assert.equal(await page.locator('#heSyllabus details').getAttribute('open'), null, 'Neurobiology syllabus must be collapsed by default');
  await page.locator('#heSyllabus summary').click();
  assert.match(await page.locator('#heSyllabus').innerText(), /Συναπτική διαβίβαση/i);
  assert.match(await page.locator('#heSyllabus').innerText(), /Νευροαπεικονιστικές τεχνικές/i);
  assert.match(await page.locator('#heSyllabus').innerText(), /Source-locked/i);

  await page.locator('[data-he-action="research"]').click();
  assert.match(await page.locator('#heToolsSummary').innerText(), /Βιοεπιστήμες/i);
  await page.locator('#heToolsDetails > summary').click();
  assert.match(await page.locator('#heResult').innerText(), /Elicit/);
  assert.match(await page.locator('#heResult').innerText(), /PubMed/);
  assert.doesNotMatch(await page.locator('#heResult').innerText(), /Scite/, 'paid full research tool must not be a free recommendation');
  await page.locator('#heToolsDetails > summary').click();

  await page.locator('[data-he-action="quiz"]').click();
  await page.locator('#heAiInput').fill('');
  const beforeNeuro = aiRequestCount;
  await page.locator('#heAiGroq').click();
  await page.waitForTimeout(100);
  assert.equal(aiRequestCount, beforeNeuro + 1, 'verified Neurobiology quiz did not call AI');
  assert.match(lastAiPayload.prompt, /Δώσε μαζί με κάθε σωστή απάντηση την τεκμηρίωση από την πηγή/);
  assert.match(lastAiPayload.prompt, /Μάθημα: Νευροβιολογία/);
  assert.match(lastAiPayload.prompt, /Ενέργεια: Quiz/);
  assert.equal(await page.locator('#heToolsDetails').getAttribute('open'), null, 'tool recommendations should remain collapsed after quiz selection');
  await page.locator('#heToolsDetails > summary').click();
  assert.match(await page.locator('#heResult').innerText(), /Στόχος: Να κάνω εξάσκηση/);
  await page.locator('#heToolsDetails > summary').click();

  assert.match(lastAiPayload.documentText, /\S/, 'quiz must be generated from the provided excerpt');

  // Unverified course: no title-only quiz generation.
  await page.selectOption('#heYear', '2');
  await page.selectOption('#heSemester', '3');
  const unverifiedOption = page.locator('#heCourse option').filter({ hasText: 'Βιολογία Ζώων ΙΙ' });
  const unverifiedValue = await unverifiedOption.getAttribute('value');
  assert.ok(unverifiedValue, 'unverified fixture course missing');
  await page.selectOption('#heCourse', unverifiedValue);
  assert.equal(await page.locator('#heSyllabus details').getAttribute('open'), null, 'unverified syllabus notice must also stay collapsed');
  await page.locator('#heSyllabus summary').click();
  assert.match(await page.locator('#heSyllabus').innerText(), /Δεν έχουμε ακόμη επαληθευμένο αναλυτικό περίγραμμα/i);

  await page.locator('[data-he-action="quiz"]').click();
  await page.locator('#heAiInput').fill('');
  // Title-only: no excerpt and no PDF, so generation must be blocked.
  await page.locator('#heSourceName').fill('');
  await page.locator('#heSourceText').fill('');
  const beforeBlocked = aiRequestCount;
  await page.locator('#heAiGroq').click();
  await page.waitForTimeout(80);
  assert.equal(aiRequestCount, beforeBlocked, 'unverified title-only quiz should be blocked');
  assert.match(await page.locator('#heAiStatus').innerText(), /Πρόσθεσε PDF ή απόσπασμα συγγράμματος/i);

  // Feedback must require the student's own material and point to the paste field.
  await page.locator('[data-he-action="feedback"]').click();
  assert.match(await page.locator('#heAiInputLabel').innerText(), /Επικόλλησε εδώ τη δουλειά σου/i);
  assert.equal(await page.locator('#heAiInput').getAttribute('aria-required'), 'true');
  assert.equal(await page.locator('#heAiInput').evaluate((el) => el.classList.contains('is-required')), true);
  // With a source present, the remaining blocker is the student's own work.
  await page.locator('#heSourceName').fill(SOURCE_NAME);
  await page.locator('#heSourceText').fill(SOURCE_TEXT);
  await page.locator('#heAiInput').fill('');
  const beforeEmptyFeedback = aiRequestCount;
  await page.locator('#heAiGroq').click();
  await page.waitForTimeout(100);
  assert.equal(aiRequestCount, beforeEmptyFeedback, 'empty feedback must not call AI');
  assert.match(await page.locator('#heAiStatus').innerText(), /χρειάζομαι τη δική σου δουλειά/i);
  assert.equal(await page.evaluate(() => document.activeElement?.id), 'heAiInput', 'empty feedback must focus the paste field');

  await page.locator('#heAiInput').fill('Δικό μου draft: Η μοριακή βιολογία μελετά...');
  const beforeFilledFeedback = aiRequestCount;
  await page.locator('#heAiGroq').click();
  await page.waitForTimeout(100);
  assert.equal(aiRequestCount, beforeFilledFeedback + 1, 'filled feedback should call AI');
  assert.match(lastAiPayload.prompt, /Δικό μου draft: Η μοριακή βιολογία μελετά/);

  // The same unverified course is allowed when the student supplies source material.
  await page.locator('[data-he-action="quiz"]').click();
  await page.locator('#heAiInput').fill('Σημειώσεις μαθήματος: Δευτεροστόμια, Εχινόδερμα, Χορδωτά.');
  const beforeMaterial = aiRequestCount;
  await page.locator('#heAiGroq').click();
  await page.waitForTimeout(100);
  assert.equal(aiRequestCount, beforeMaterial + 1, 'student-provided material should unlock generation');
  assert.match(lastAiPayload.system, /μόνο από το διαθέσιμο απόσπασμα συγγράμματος/i);
  assert.match(lastAiPayload.prompt, /Δευτεροστόμια, Εχινόδερμα, Χορδωτά/);

  // Computing courses should prioritize coding-specific tools.
  await page.selectOption('#heInstitution', 'aueb');
  await page.selectOption('#heDepartment', 'aueb-cs');
  const progOption = page.locator('#heCourse option').filter({ hasText: 'Εισαγωγή στον Προγραμματισμό Υπολογιστών' });
  const progValue = await progOption.getAttribute('value');
  assert.ok(progValue, 'AUEB programming course missing');
  await page.selectOption('#heCourse', progValue);
  await page.locator('[data-he-action="feedback"]').click();
  assert.match(await page.locator('#heToolsSummary').innerText(), /Πληροφορική \/ Προγραμματισμός/i);
  await page.locator('#heToolsDetails > summary').click();
  assert.match(await page.locator('#heResult').innerText(), /GitHub Copilot/);
  await page.locator('#heToolsDetails > summary').click();

  const storage = await page.evaluate(() => ({
    local: Object.keys(localStorage),
    session: Object.keys(sessionStorage),
    cookie: document.cookie,
  }));
  assert.deepEqual(storage.local, []);
  assert.deepEqual(storage.session, []);
  assert.equal(storage.cookie, '');

  const overflow = await page.evaluate(() => Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth));
  assert.ok(overflow <= 1, `Higher Education pilot has mobile horizontal overflow: ${overflow}px`);

  assert.deepEqual(failed, [], `same-origin failures: ${failed.join(', ')}`);
  assert.deepEqual(errors, [], `browser errors: ${errors.join('\n')}`);

  console.log('Higher Education structured source-lock pilot smoke passed.');
} finally {
  await browser.close();
}
