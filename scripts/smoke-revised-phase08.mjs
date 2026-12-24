/* global document, innerWidth */
import {chromium, expect} from '@playwright/test';import {readFileSync,writeFileSync,existsSync} from 'node:fs';
const mr=JSON.parse(readFileSync('src/i18n/mr.ts','utf8').replace('export const mr: Record<string, string> = ',''));
const browser=await chromium.launch();const errors=[],results=[];const base='http://127.0.0.1:4173';
try {
for(const lang of ['en','mr']) for(const width of [390,1440]) {
 const page=await browser.newPage({viewport:{width,height:960},reducedMotion:'reduce'});
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 await page.goto(base+'/');await page.locator(`.language-switcher button[lang=${lang}]`).click();
 for(const [path,title,name] of [['/','Where Beautiful Journeys Begin','home'],['/about','About Us','about'],['/services','Bhagya Services','services'],['/how-it-works','How It Works','how-it-works'],['/contact','Contact Us','contact'],['/enquiry','Matrimonial enquiry','enquiry'],['/missing-page','404 — Page not found','404']]) {
  const response=await page.goto(base+path);await expect(page.locator('html')).toHaveAttribute('lang',lang);await expect(page.getByRole('heading',{level:1})).toHaveText(lang==='mr'?mr[title]:title);
  if(response.status()!==200)throw Error('Static route '+path);
  await expect(page.locator('a[href^="https://wa.me/"],.mobile-contact-bar,.floating-whatsapp')).toHaveCount(0);
  if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth))throw Error('Overflow '+path);
  if(path==='/contact')await expect(page.locator('.enquiry-form button[type=submit]')).toBeDisabled();
  if(path==='/enquiry') {
   await page.locator('#biodata-fullName').fill('PRODUCTION SMOKE TEST FIXTURE ONLY');
   await page.locator(`.language-switcher button[lang=${lang==='en'?'mr':'en'}]`).click();
   await expect(page.locator('#biodata-fullName')).toHaveValue('PRODUCTION SMOKE TEST FIXTURE ONLY');
   await page.locator(`.language-switcher button[lang=${lang}]`).click();
  }
  if(path!=='/missing-page'){
   await page.locator('main img').evaluateAll(images=>images.forEach(image=>image.loading='eager'));
   await page.locator('main img').evaluateAll(images=>Promise.all(images.map(image=>image.decode())));
   await page.evaluate(()=>document.fonts.ready);
   await page.screenshot({path:`artifacts/revised-phase08-${name}-${lang}-${width}.png`,fullPage:true});
  }
  results.push({path,lang,width,status:response.status()});
 }
 if((await page.evaluate(()=>Object.keys(localStorage))).join()!=='apex-language')throw Error('Unexpected storage');
 await page.close();
}
// Verify the built lazy form and PDF chunks through a complete, test-only handoff preparation.
for(const lang of ['en','mr']){
 const page=await browser.newPage({viewport:{width:1440,height:960}});await page.goto(base+'/enquiry');await page.locator(`.language-switcher button[lang=${lang}]`).click();
 const next=()=>page.locator('.biodata-actions button[type=submit]').click();
 for(const [key,value]of Object.entries({fullName:'PRODUCTION TEST FIXTURE ONLY',location:'Fictional location',mobile:'9876543210'}))await page.locator('#biodata-'+key).fill(value);
 await page.locator('#biodata-applicant').selectOption('Bride');await page.locator('#biodata-casteId').click();await page.getByRole('option',{name:lang==='en'?'Maratha':'मराठा',exact:true}).click();await page.locator('#biodata-subCasteId').click();await page.getByRole('option',{name:lang==='en'?'96 Kuli Maratha':'९६ कुळी मराठा',exact:true}).click();await next();await page.locator('#biodata-maritalStatus').selectOption('First Marriage');await next();await page.locator('#biodata-dob').fill('1995-01-01');await next();await next();await page.locator('#biodata-occupation').selectOption('Other');await next();await next();
 const now=new Date();const date=`${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;
 await page.locator('#biodata-declarationDate').fill(date);await page.locator('#biodata-acknowledgement').fill('PRODUCTION TEST FIXTURE ONLY');await page.locator('input[name=declaration]').check();await next();
 const download=page.waitForEvent('download');await page.getByRole('button',{name:lang==='mr'?mr['Download Biodata PDF']:'Download Biodata PDF',exact:true}).click();await(await download).saveAs(`artifacts/apex-biodata-production-test-only-${lang}.pdf`);await page.close();
}
if(errors.length)throw Error(JSON.stringify(errors));if(!existsSync('dist/enquiry/index.html')||!existsSync('dist/.htaccess'))throw Error('Missing static deployment output');
writeFileSync('artifacts/revised-phase08-production-smoke.json',JSON.stringify({results,errors,pdfLanguages:['en','mr'],personalStorage:false,staticEnquiryEntry:true,apacheFallback:true},null,2));console.log('Production smoke passed: 28 route/language/viewport combinations, both lazy PDF exports, form preservation, missing-contact gates and static Apache output.');
}finally{await browser.close()}

