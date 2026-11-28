// Routing, deep links (valid/invalid/empty/huge params), history, EL/EN switch.
import { test, expect, findTranslationLeaks, greekRatio, IS_PROD, openZoneFromHome } from './fixtures.mjs';

test.describe('home + routing', () => {
  test('@smoke home renders the task finder (6 tasks) without runtime errors', async ({ page, qa }) => {
    const resp = await page.goto('/');
    expect(resp.status()).toBe(200);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('#homeV9Finder [data-finder-need]')).toHaveCount(6);
    expect(qa.pageErrors, 'uncaught exceptions').toEqual([]);
    expect(qa.consoleErrors, 'console errors').toEqual([]);
  });

  test('@smoke choose age zone → deep link, back/forward', async ({ page, qa }) => {
    await page.goto('/');
    await openZoneFromHome(page, 'primary');
    await expect(page).toHaveURL(/\/primary\/guardian\/tools$/);
    await expect(page.locator('#pathView')).toBeVisible();
    await page.locator('#viewTabQuiz').click();
    await expect(page).toHaveURL(/\/primary\/guardian\/quiz$/);
    await page.goBack();
    await expect(page).toHaveURL(/\/primary\/guardian\/tools$/);
    await page.goBack();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator('#homeV9Finder')).toBeVisible();
    await page.goForward();
    await expect(page).toHaveURL(/\/primary\/guardian\/tools$/);
    expect(qa.pageErrors).toEqual([]);
  });

  test('refresh on a zone route keeps the route', async ({ page }) => {
    await page.goto('/primary/guardian/tools');
    await page.reload();
    await expect(page).toHaveURL(/\/primary\/guardian\/tools$/);
    await expect(page.locator('#pathView')).toBeVisible();
  });

  test('home → zone → refresh → browser Back shows the zone picker', async ({ page }) => {
    await page.goto('/');
    await openZoneFromHome(page, 'primary');
    await page.reload();
    await page.goBack();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator('#homeV9Finder')).toBeVisible();
  });

  for (const path of ['/index.html', '/about', '/guide', '/privacy-policy', '/nowhere/guardian/tools', '/en']) {
    test(`non-existent/extensionless URL ${path} shows readable content (not a blank page)`, async ({ page }) => {
      await page.goto(path);
      await page.waitForTimeout(2500);
      await expect(page.locator('h1:visible').first()).toBeVisible();
    });
  }

  for (const zone of ['preschool', 'middle', 'high']) {
    test(`age zone from finder: ${zone}`, async ({ page, qa }) => {
      await page.goto('/');
      await openZoneFromHome(page, zone);
      await page.waitForLoadState('load');
      await expect(page.locator('h1:visible, h2:visible').first()).toBeVisible();
      expect(qa.pageErrors).toEqual([]);
    });
  }

  const deep = {
    valid_tutor_modes: '/primary/guardian/tutor?mode=challenge&grade=e&subject=istoria-e-dimotikou',
    unknown_mode: '/primary/guardian/tutor?mode=__nope__&grade=zzz&subject=__nope__',
    empty_params: '/primary/guardian/tutor?mode=&grade=&subject=&topicText=',
    xss_params: '/primary/guardian/tutor?mode=%3Cscript%3Ealert(1)%3C/script%3E&topicText=%22%3E%3Cimg%20src=x%20onerror=alert(1)%3E',
    huge_param: '/primary/guardian/tutor?topicText=' + 'A'.repeat(6000),
    unknown_view: '/primary/guardian/xyz',
    unknown_role: '/primary/robot/tools',
    preschool_student_tutor: '/preschool/student/tutor',
    primary_student_tutor_not_allowed: '/primary/student/tutor',
    trailing_slash: '/primary/guardian/tools/',
    double_slash: '//primary//guardian//tools',
    quiz_bad_gap: '/primary/guardian/quiz?gap=__nope__&quiz=__nope__&grade=zzz',
  };
  for (const [name, path] of Object.entries(deep)) {
    test(`deep link handled gracefully: ${name}`, async ({ page, qa }) => {
      let dialogSeen = false;
      page.on('dialog', async (d) => { dialogSeen = true; await d.dismiss(); });
      const resp = await page.goto(path.startsWith('//') ? '/' + path.replace(/^\/+/, '') : path);
      expect(resp.status(), 'HTTP status (soft-404 behaviour documented in REPORT F-03)').toBeLessThan(500);
      await page.waitForTimeout(600);
      await expect(page.locator('h1:visible, h2:visible').first()).toBeVisible();
      expect(dialogSeen, 'reflected XSS via query params').toBe(false);
      expect(qa.pageErrors).toEqual([]);
      const leaks = findTranslationLeaks(await page.locator('body').innerText());
      expect(leaks).toEqual([]);
    });
  }

  test('primary student cannot open AI tutor (age gate)', async ({ page }) => {
    await page.goto('/primary/student/tutor');
    await page.waitForTimeout(500);
    expect(await page.locator('#tutorInput').count(), 'AI Help textarea must not be available to primary-age students').toBe(0);
  });

  test('unknown URL returns a real 404', async ({ page }) => {
    const resp = await page.goto('/this-page-does-not-exist-' + Date.now());
    expect(resp.status()).toBe(404);
  });
  test('unknown URL is not self-canonical / is noindex', async ({ page }) => {
    const p = '/this-page-does-not-exist-2';
    await page.goto(p);
    await page.waitForTimeout(500);
    const canonical = await page.evaluate(() => document.querySelector('link[rel=canonical]')?.href);
    const robots = await page.evaluate(() => document.querySelector('meta[name=robots]')?.content || '');
    expect(robots).toMatch(/noindex/i);
    expect(Boolean(canonical?.endsWith(p))).toBe(false);
  });
});

const LANG_PAGES = ['/', '/primary/guardian/tools', '/xartis-ylis.html', '/study.html', '/sign-language.html', '/special-education.html', '/guide.html', '/privacy-policy.html', '/about.html', '/methodology.html', '/school-ai-use.html', '/accessibility.html'];
// Pages whose visible text is mostly Greek DATA (official curriculum / ΕΝΓ concept names) – ratio is reported, not asserted.
const DATA_HEAVY = new Set(['/study.html', '/sign-language.html']);
// Pages with a language switch share the same local preference key.
const EN_PAGE_ROUTES = new Set(['/privacy-policy.html','/about.html','/school-ai-use.html','/accessibility.html','/special-education.html']);
const visibleTextOf = (page) => page.evaluate(() => {
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); const out = [];
  while (w.nextNode()) { const n = w.currentNode; const el = n.parentElement; if (!el || ['SCRIPT', 'STYLE', 'NOSCRIPT'].includes(el.tagName)) continue; const cs = getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden') continue; const t = n.textContent.trim(); if (t) out.push(t); }
  return out.join('\n');
});
const enButton = (page,path) => EN_PAGE_ROUTES.has(path)
  ? page.locator('a[hreflang="en"][href="/en'+path+'"]').first()
  : page.locator('#langEn, #enBtn, button[data-lang="en"], button:text-is("EN")').first();
test.describe('EL/EN switch', () => {
  for (const path of LANG_PAGES) {
    test(`${path}: EN keeps route, sets <html lang>, no i18n keys`, async ({ page, qa }) => {
      await page.goto(path);
      await page.waitForTimeout(500);
      const before = await page.evaluate(() => location.pathname + location.search);
      const btn = enButton(page,path);
      expect(await btn.count(),path+' must expose an English language control or translated page').toBeGreaterThan(0);
      if(path==="/") await Promise.all([page.waitForURL("**/en/"),btn.click()]);
      else await btn.click();
      await page.waitForTimeout(600);
      expect(await page.evaluate(() => location.pathname + location.search), 'correct language route').toBe(path==='/'?'/en/':EN_PAGE_ROUTES.has(path)?'/en'+path:before);
      const text = await visibleTextOf(page);
      expect(findTranslationLeaks(text), 'raw translation keys / undefined').toEqual([]);
      const ratio = greekRatio(text);
      test.info().annotations.push({ type: 'greek-ratio-after-EN', description: ratio.toFixed(3) });
      if (!DATA_HEAVY.has(path)) expect(ratio, `Greek text left after switching to EN (${(ratio * 100).toFixed(0)}%)`).toBeLessThan(0.35);
      expect(await page.evaluate(() => document.documentElement.lang)).toBe('en');
      expect(qa.pageErrors).toEqual([]);
    });
    test(`${path}: EN persists after reload`, async ({ page }) => {
      await page.goto(path);
      await page.waitForTimeout(500);
      const btn = enButton(page,path);
      expect(await btn.count(),path+' must expose an English language control or translated page').toBeGreaterThan(0);
      if(path==="/") await Promise.all([page.waitForURL("**/en/"),btn.click()]);
      else await btn.click();
      await page.waitForTimeout(400);
      await page.reload();
      await page.waitForTimeout(700);
      expect(await page.evaluate(() => document.documentElement.lang)).toBe('en');
    });
  }
  test('Special Education English overview declares Greek curriculum and opens each real school pathway', async ({page,qa})=>{
    await page.goto('/en/special-education.html');
    await expect(page.locator('#languageNote')).toBeVisible();
    await expect(page.locator('main')).toContainText('currently in Greek');
    for(const [branch,section] of [['special-gymnasium','spSpecialGymnasium'],['special-lyceum','spSpecialLyceum'],['eneegyl','spEneegyl']]){
      await page.goto('/en/special-education.html');
      await page.locator('main a[href="/special-education.html?branch='+branch+'"]').click();
      await expect(page.locator('#'+section)).toBeVisible();
      await expect(page.locator('#spHome')).toBeHidden();
      await expect(page.locator('#'+section+' .sp-grade-tab').first()).toBeVisible();
    }
    expect(qa.pageErrors).toEqual([]);
  });
  test('EN chosen on home survives navigation to /study.html', async ({ page }) => {
    await page.goto('/');
    await Promise.all([page.waitForURL("**/en/"),page.locator('#langEn').click()]);
    await page.locator('#homeV9Finder [data-finder-need="study"]').click();
    const link = page.locator('#homeV9FinderCta[href="/study.html"]');
    await link.scrollIntoViewIfNeeded();
    // The home loader can replay the click asynchronously after loading its
    // heavy data. A generic waitForLoadState may resolve on the old document.
    await Promise.all([
      page.waitForURL(u => u.pathname === '/study.html', {waitUntil:'domcontentloaded',timeout:30000}),
      link.click()
    ]);
    await expect(page.locator('html')).toHaveAttribute('lang','en');
    await expect(page.locator('main')).toBeVisible();
  });
});

test('English home has independently addressable fully translated navigation and correct ages',async({page,qa})=>{
  await page.goto('/en/');
  await expect(page.locator('html.navigator-home-ready')).toHaveCount(1);
  await expect(page.locator('html')).toHaveAttribute('lang','en');
  await expect(page.locator('#homeV8FinderTitle')).toHaveText('What do you want to do today?');
  await expect(page.locator('#homeV11PathsTitle')).toHaveText('Pathways for');
  await expect(page.locator('#homeV9MoreTitle')).toHaveText('Learn another way');
  await expect(page.locator('#homeV11Trust h2')).toHaveText('How it works');
  await expect(page.locator('.hero__subtitle')).toContainText('4–18');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href','https://www.aitools4kids.gr/en/');
  await expect(page.locator('footer a[href="/en/terms-of-use.html"]')).toBeVisible();
  await expect(page.locator('footer a[href="/en/contact.html"]')).toBeVisible();
  await page.reload();
  await expect(page.locator('#homeV8FinderTitle')).toHaveText('What do you want to do today?');
  await Promise.all([page.waitForURL(u=>u.pathname==='/'),page.locator('#langEl').click()]);
  await expect(page.locator('#homeV8FinderTitle')).toHaveText('Τι θέλεις να κάνεις σήμερα;');
  await expect(page.locator('.hero__subtitle')).toContainText('4–18');
  expect(qa.pageErrors).toEqual([]);
});
test('contact pages and terms provide a usable language-specific contact form without sending data',async({page})=>{
  for(const [lang,prefix] of [['el',''],['en','/en']]){
    await page.goto(prefix+'/terms-of-use.html');
    await expect(page.locator('html')).toHaveAttribute('lang',lang);
    await page.locator('main a[href="'+prefix+'/contact.html"]').click();
    await page.locator('main a[href*="mode=contact"]').click();
    await expect(page.locator('html')).toHaveAttribute('lang',lang);
    await expect(page.locator('#problem')).toBeVisible();
    await expect(page.locator('#contactEmail')).not.toHaveAttribute('required','');
    await expect(page.locator('#correction')).toHaveCount(0);
    await expect(page.locator('#reportForm')).toHaveAttribute('action',/^https:\/\/formsubmit\.co\//);
  }
});
