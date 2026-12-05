import {test,expect} from './fixtures.mjs';
for(const lang of ['el','en'])test('AI literacy '+lang+': compact, accessible disclosures and direct links',async({page})=>{
 const url=lang==='en'?'/en/ai-literacy.html':'/ai-literacy.html';
 await page.goto(url);await expect(page.locator('.ailit .domain')).toHaveCount(4);await expect(page.locator('.ailit .domain[open]')).toHaveCount(0);await expect(page.locator('.ailit .intro-art')).toBeVisible();await page.locator('#domain-E > summary').focus();await page.keyboard.press('Enter');await expect(page.locator('#domain-E')).toHaveAttribute('open','');await page.locator('#E3 summary').click();await expect(page.locator('#E3 .task')).toBeVisible();await page.goto(url+'#C1');await expect(page.locator('#domain-C')).toHaveAttribute('open','');await expect(page.locator('#C1 .task')).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2)).toBe(true);
});
