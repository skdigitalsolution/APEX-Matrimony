import { test, expect } from '@playwright/test';
test('sticky enquiry responsive navigation and screenshots', async ({ page }) => {
 for (const language of ['en', 'mr']) {
  await page.goto('/');
  await page.evaluate(lang => localStorage.setItem('apex-language', lang), language);
  await page.reload();
  for (const width of [320,360,390,430]) {
   await page.setViewportSize({width,height:844});
   const button=page.locator('.mobile-sticky-enquiry');
   await expect(button).toBeVisible();
   await expect(button).toHaveText(language==='en'?'Enquire Now':'आत्ताच चौकशी करा');
   await page.waitForTimeout(500);
   await page.screenshot({path:`artifacts/sticky-enquiry-${language}-${width}.png`});
   await page.evaluate(()=>window.scrollTo(0,document.body.scrollHeight));
   await expect(button).toBeVisible();
  }
  await page.locator('.mobile-sticky-enquiry').click();
  await expect(page).toHaveURL(/\/enquiry/);
  await expect(page.locator('.mobile-sticky-enquiry')).toHaveCount(0);
 }
 await page.setViewportSize({width:1440,height:1000});
 await page.goto('/');
 await expect(page.locator('.mobile-sticky-enquiry')).toBeHidden();
 await page.waitForTimeout(500);
   await page.screenshot({path:'artifacts/sticky-enquiry-desktop.png'});
});

