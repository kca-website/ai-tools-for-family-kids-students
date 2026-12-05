import {test,expect} from './fixtures.mjs';
for(const lang of ['el','en'])test('AI literacy '+lang+': compact, accessible disclosures, real practice and direct links',async({page})=>{
 const url=lang==='en'?'/en/ai-literacy.html':'/ai-literacy.html';
 await page.goto(url);
 await expect(page.locator('.ailit .domain')).toHaveCount(4);await expect(page.locator('.ailit .domain[open]')).toHaveCount(0);await expect(page.locator('.ailit .intro-art')).toBeVisible();
 await page.locator('#domain-E > summary').focus();await page.keyboard.press('Enter');await expect(page.locator('#domain-E')).toHaveAttribute('open','');
 await page.locator('#E3 summary').click();await expect(page.locator('#E3 .task')).toBeVisible();
 await page.locator('#E3 button[data-good="false"]').first().click();await expect(page.locator('#E3 .practice-feedback')).not.toBeEmpty();
 await page.locator('#E3 button[data-good="true"]').click();await expect(page.locator('#E3 .practice-feedback')).toHaveAttribute('data-result','correct');
 await page.goto(url+'#C1');await expect(page.locator('#domain-C')).toHaveAttribute('open','');await expect(page.locator('#C1 > details')).toHaveAttribute('open','');await expect(page.locator('#C1 .task')).toBeVisible();
 await page.reload();await expect(page.locator('#C1 .task')).toBeVisible();
 await page.goto(url+'#C2');await expect(page.locator('#C2 .prototype-poster')).toBeVisible();const initial=await page.locator('#C2 .prototype-poster strong').textContent();await page.locator('#C2 select').first().selectOption('water');await expect(page.locator('#C2 .prototype-poster strong')).not.toHaveText(initial);
 await page.goto(url+'#S3');await expect(page.locator('#S3 .lab-result')).toBeVisible();const wrong=await page.locator('#S3 .lab-result').textContent();await page.locator('#S3 select').first().selectOption('full');await expect(page.locator('#S3 .lab-result')).not.toHaveText(wrong);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2)).toBe(true);
 await page.goto('/ai-scenarios.html?route=verify'+(lang==='en'?'&lang=en':''));await expect(page.locator('#lab')).toHaveClass(/open/);await expect(page.locator('html')).toHaveAttribute('lang',lang);
});
