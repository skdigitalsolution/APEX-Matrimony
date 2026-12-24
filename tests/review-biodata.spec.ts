import { readFileSync } from 'node:fs';
import { test, expect } from '@playwright/test';
import { today } from '../src/data/biodata';
import { mr } from '../src/i18n/mr';
for (const language of ['en','mr'] as const) for (const mobile of [false,true]) {
 test(`review latest inputs, date, consent and PDF ${language} ${mobile ? 'touch' : 'desktop'}`, async ({browser}) => {
  const context=await browser.newContext({ viewport:{width:mobile?390:1440,height:960}, hasTouch:mobile, isMobile:mobile, reducedMotion:'no-preference' });
  const page=await context.newPage();
  const errors:string[]=[];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('console',message=>{if(message.type()==='error')errors.push(message.text())});
  await page.goto('http://127.0.0.1:5173/enquiry');
  await page.getByRole('button',{name:language==='en'?'English':'मराठी',exact:true}).click();
  const submit=async()=>{const b=page.locator('.biodata-actions button[type="submit"]');if(mobile)await b.tap();else await b.click()};
  const name=language==='en'?'Synthetic Test Applicant':'नमुना अर्जदार चाचणी';
  await page.locator('#biodata-fullName').fill(name);
  await page.locator('#biodata-applicant').selectOption('Bride');
  await page.locator('#biodata-casteId').click();
  await page.getByRole('option',{name:language==='en'?'Maratha':'मराठा',exact:true}).click();
  await page.locator('#biodata-subCasteId').click();
  await page.getByRole('option',{name:language==='en'?'96 Kuli Maratha':'९६ कुळी मराठा',exact:true}).click();
  await page.locator('#biodata-location').fill('Synthetic location');
  await page.locator('#biodata-mobile').fill('9876543210');await submit();
  await page.locator('#biodata-maritalStatus').selectOption('First Marriage');await submit();
  await page.locator('#biodata-dob').fill('1995-01-01');await submit();await submit();
  await page.locator('#biodata-occupation').selectOption('Other');await submit();await submit();
  await page.locator('#biodata-acknowledgement').fill(name);
  await page.locator('input[name="declaration"]').check();
  await submit();
  await expect(page.locator('#biodata-declarationDate')).toBeFocused();
  await expect(page.locator('#biodata-declarationDate')).toHaveAttribute('aria-invalid','true');
  await expect(page.locator('.biodata-validation-summary')).toBeVisible();
  await page.locator('#biodata-declarationDate').fill(today());
  await page.locator('#biodata-acknowledgement').fill('  '+name.toUpperCase().replaceAll(' ','   ')+'  ');
  await submit();
  await expect(page.locator('.biodata-preview')).toBeVisible();
  await page.screenshot({path:`artifacts/review-${language}-${mobile?'touch':'desktop'}-preview.png`,fullPage:true});
  await expect(page.getByRole('button',{name:language==='mr'?mr['Download Biodata PDF']:'Download Biodata PDF',exact:true})).toHaveCount(0);
  const submitLabel=language==='mr'?mr['Submit']:'Submit';
  const emailSubmit=page.getByRole('button',{name:submitLabel,exact:true});
  await expect(emailSubmit).toBeDisabled();
  await page.locator('input[name="sharingConsent"]').check();
  await expect(emailSubmit).toBeEnabled();
  await page.evaluate(()=>{
    document.addEventListener('click',event=>{
      const target=(event.target as Element).closest('a');
      if(target?.href.startsWith('mailto:')){event.preventDefault();Object.assign(window,{testEmailDraft:target.href})}
    },true);
  });
  const submissionPdf=page.waitForEvent('download');
  await emailSubmit.click();
  const pdfPath=`artifacts/email-enquiry-${language}-${mobile?'touch':'desktop'}.pdf`;
  await (await submissionPdf).saveAs(pdfPath);
  expect(readFileSync(pdfPath).toString('latin1').match(/\/Type \/Page\b/g)).toHaveLength(2);
  await expect(page.getByRole('status')).toBeVisible();
  const draft=await page.evaluate(()=>(window as typeof window & {testEmailDraft:string}).testEmailDraft);
  expect(draft).toContain('mailto:Sarojiniwakade94@gmail.com?');
  expect(decodeURIComponent(draft)).not.toContain(name);
  expect(draft).not.toContain('9876543210');
  await page.screenshot({path:`artifacts/email-enquiry-${language}-${mobile?'touch':'desktop'}.png`,fullPage:true});
  await page.locator('input[name="sharingConsent"]').uncheck();
  await expect(emailSubmit).toBeDisabled();
  expect(errors).toEqual([]);
  await context.close();
 });
}
