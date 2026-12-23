import { test, expect } from '@playwright/test';
for (const language of ['en','mr']) for (const width of [320,360,390,768,1024,1440,1920]) test(`enquiry editorial ${language} ${width}`, async ({page}) => {
 await page.setViewportSize({width,height:1000});
 await page.goto('/enquiry');
 await page.evaluate(lang=>localStorage.setItem('apex-language',lang),language);
 await page.reload();
 await expect(page.locator('.biodata-form')).toBeVisible();
 await expect(page.locator('.mobile-sticky-enquiry')).toHaveCount(0);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 if(width<768) await expect(page.locator('.enquiry-mobile-progress')).toBeVisible();
 else await expect(page.locator('.enquiry-sidebar')).toBeVisible();
 await page.screenshot({path:`artifacts/enquiry-editorial-${language}-${width}.png`,fullPage:true});
});
