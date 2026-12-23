import { chromium } from 'playwright';
const browser=await chromium.launch();
try {
 for(const language of ['en','mr']) for(const mobile of [false,true]) {
  const context=await browser.newContext({viewport:{width:mobile?390:1440,height:960},hasTouch:mobile,isMobile:mobile});
  const page=await context.newPage(); const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  await page.goto('https://skdigitalsolution.github.io/APEX-Matrimony/enquiry');
  await page.getByRole('button',{name:language==='en'?'English':'मराठी',exact:true}).click();
  const submit=async()=>{const b=page.locator('.biodata-actions button[type="submit"]');if(mobile)await b.tap();else await b.click()};
  const name=language==='en'?'Synthetic Test Applicant':'नमुना अर्जदार चाचणी';
  for(const [field,value] of Object.entries({fullName:name,location:'Synthetic location',mobile:'9876543210'}))await page.locator(`#biodata-${field}`).fill(value);
  await page.locator('#biodata-applicant').selectOption('Bride');await submit();
  await page.locator('#biodata-maritalStatus').selectOption('First Marriage');await submit();
  await page.locator('#biodata-dob').fill('1995-01-01');await submit();await submit();
  await page.locator('#biodata-occupation').selectOption('Other');await submit();await submit();
  const now=new Date();const date=`${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;
  await page.locator('#biodata-declarationDate').fill(date);await page.locator('#biodata-acknowledgement').fill(name);await page.locator('input[name="declaration"]').check();
  const diagnostics=await page.locator('.biodata-actions button[type="submit"]').evaluate(el=>({type:el.type,disabled:el.disabled,pointerEvents:el.ownerDocument.defaultView.getComputedStyle(el).pointerEvents}));
  await submit();await page.locator('.biodata-preview').waitFor({timeout:10000});
  await page.screenshot({path:`artifacts/live-review-baseline-${language}-${mobile?'touch':'desktop'}.png`,fullPage:true});
  console.log(JSON.stringify({language,mobile,preview:true,diagnostics,errors}));await context.close();
 }
} finally {await browser.close()}

