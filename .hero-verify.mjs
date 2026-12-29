import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const browser = await chromium.launch();
for (const width of [390, 1440]) {
  const page = await browser.newPage({viewport:{width,height:900}});
  await page.addInitScript(() => localStorage.setItem('apex-language','en'));
  await page.goto('http://127.0.0.1:4174/',{waitUntil:'networkidle'});
  const size = width < 768 ? 'mobile' : 'desktop';
  for (const lang of ['en','mr','en']) {
    await page.locator(`.language-switcher button[lang="${lang}"]`).click();
    await page.waitForFunction(expected => { const img=document.querySelector('.hero-banner'); return img?.complete && img.naturalWidth > 0 && img.currentSrc.endsWith(expected) }, `apex-${size}${lang==='mr'?'-mr':''}.webp`);
    const result=await page.locator('.hero-banner').evaluate(img=>({src:img.currentSrc, alt:img.alt, width:img.clientWidth, height:img.clientHeight, naturalWidth:img.naturalWidth, naturalHeight:img.naturalHeight}));
    assert.ok(Math.abs(result.width/result.height-result.naturalWidth/result.naturalHeight)<0.001);
    assert.equal(await page.locator('.hero-banner-wrapper').getAttribute('data-language'),lang);
    assert.ok(result.alt.includes(lang==='mr'?'मोफत':'free'));
    for(const [selector,href] of [['register','/enquiry'],['whatsapp','https://wa.me/919969324544'],['email','mailto:Apexbhagyavadhivarsuchakkendra94@gmail.com']]) {
      const a=page.locator(`.hero-banner-${selector}`); assert.equal(await a.getAttribute('href'),href); await a.scrollIntoViewIfNeeded();
      assert.ok(await a.evaluate(e=>{const r=e.getBoundingClientRect(); return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===e}));
    }
    assert.equal(await page.evaluate(()=>performance.getEntriesByType('navigation').length),1);
    console.log(width,lang,result.src);
  }
  if(width<768) assert.ok(await page.locator('.mobile-sticky-enquiry').isVisible());
  await page.close();
}
await browser.close();
