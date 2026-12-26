import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { biodataDatabasePayload, biodataDefaults, biodataFields, biodataSchema, biodataSections, today } from '../src/data/biodata';
import { mr } from '../src/i18n/mr';
for(const language of ['en','mr'] as const) for(const long of [false,true]) test(`PDF all visible fields ${language} ${long?'continuation':'two pages'}`, async({page})=>{
 await page.goto('/enquiry');
 const values={...biodataDefaults};
 for(const field of biodataFields.flat()) values[field.name]=field.options?.[0] ?? `Sample ${field.name}`;
 Object.assign(values,{fullName:language==='en'?'Synthetic Test Applicant':'नमुना अर्जदार चाचणी',applicant:'Bride',casteId:'maratha',casteOther:'',subCasteId:'96-kuli-maratha',subCasteOther:'',mobile:'9876543210',email:'fixture@example.test',dob:'1995-01-01',heightFeet:'5 ft',heightInches:'7 in',childrenCount:'2',maritalStatus:'Divorced',children:'Yes',occupation:'Employment',birthTime:'10:30',declarationDate:today(),declaration:true});
 values.formFilledBy=values.fullName; values.relationship='Father';
 if(long) {values.familyBackground=('Detailed synthetic family information. '.repeat(80))+'FAMILY END';values.expectations=('Detailed synthetic expectations. '.repeat(80))+'EXPECTATIONS END'}
 const download=page.waitForEvent('download');
 const rendered=await page.evaluate(async({values,language,mr})=>{
  const drawn:string[]=[];
  const original=CanvasRenderingContext2D.prototype.fillText;
  CanvasRenderingContext2D.prototype.fillText=function(text,x,y){drawn.push(text);original.call(this,text,x,y)};
  try {const modulePath='/src/utils/biodataPdf.ts';const {downloadBiodata}=await import(modulePath);await downloadBiodata(values,null,language,(value:unknown)=>typeof value==='string'&&language==='mr'?(mr[value]??value):value);return drawn.join(' ')} finally {CanvasRenderingContext2D.prototype.fillText=original}
 },{values,language,mr});
 const pdfPath=`artifacts/complete-biodata-${language}-${long?'continuation':'two-pages'}.pdf`;
 await (await download).saveAs(pdfPath);
 const count=readFileSync(pdfPath).toString('latin1').match(/\/Type \/Page\b/g)?.length??0;
 if(long) expect(count).toBeGreaterThan(2);else expect(count).toBe(2);
 const t=<T,>(value:T):T=>(typeof value==='string'&&language==='mr'?(mr[value]??value):value) as T;
 for(const section of biodataSections(values,t,language))for(const row of section.rows)expect(rendered.replace(/\s+/g,' ')).toContain(row.value.replace(/\s+/g,' '));
});

for(const language of ['en','mr'] as const) test(`categorized bilingual fields, searchable caste/sub-caste, height validation, review and PDF (${language})`, async({page})=>{
 await page.setViewportSize({width:1440,height:960});
 await page.goto('/enquiry');
 await page.getByRole('button',{name:language==='en'?'English':'मराठी',exact:true}).click();
 const next=()=>page.locator('.biodata-actions button[type="submit"]').click();
 const name=language==='en'?'Synthetic Test Applicant':'नमुना अर्जदार चाचणी';
 // Step 1: Verify Sub-Caste is disabled until Caste is chosen, and mandatory validation triggers
 await expect(page.locator('#biodata-subCasteId')).toBeDisabled();
 await page.locator('#biodata-fullName').fill(name);
 await page.locator('#biodata-applicant').selectOption('Bride');
 await page.locator('#biodata-location').fill('Pune');
 await page.locator('#biodata-mobile').fill('9876543210');
 await next();
 await expect(page.locator('#biodata-casteId-error')).toBeVisible();
 // Search Caste (supports both English and Marathi query) and check dependent Sub-Caste options
 await page.locator('#biodata-casteId').click();
 await page.locator('[data-field="casteId"] input[type="search"]').fill(language==='en'?'Brahmin':'ब्राह्मण');
 await page.getByRole('option',{name:language==='en'?'Brahmin':'ब्राह्मण',exact:true}).click();
 await expect(page.locator('#biodata-subCasteId')).toBeEnabled();
 await page.locator('#biodata-subCasteId').click();
 await expect(page.getByRole('option',{name:language==='en'?'Deshastha Brahmin':'देशस्थ ब्राह्मण',exact:true})).toBeVisible();
 // Switch Caste to Maratha -> dependent Sub-Caste resets and loads Maratha sub-castes
 await page.locator('#biodata-casteId').click();
 await page.locator('[data-field="casteId"] input[type="search"]').fill('Maratha');
 await page.getByRole('option',{name:language==='en'?'Maratha':'मराठा',exact:true}).click();
 await page.locator('#biodata-subCasteId').click();
 await page.locator('[data-field="subCasteId"] input[type="search"]').fill('96');
 await page.getByRole('option',{name:language==='en'?'96 Kuli Maratha':'९६ कुळी मराठा',exact:true}).click();
 await next();
 // Step 2: Marital status
 await page.locator('#biodata-maritalStatus').selectOption('First Marriage');
 await next();
 // Step 3: Personal information — paired Height (Feet & Inches) validation + Physical Disability
 await page.locator('#biodata-dob').fill('1995-01-01');
 await page.locator('#biodata-heightFeet').selectOption('5 ft');
 await next();
 await expect(page.locator('#biodata-height-error')).toBeVisible();
 await page.locator('#biodata-heightInches').selectOption('6 in');
 await page.locator('#biodata-disability').selectOption('No');
 await next();
 // Step 4: Horoscope details — Nadi, Gana, Varna, Mangal Dosha
 await page.locator('#biodata-nadi').selectOption('Madhya');
 await page.locator('#biodata-gana').selectOption('Dev');
 await page.locator('#biodata-varna').selectOption('Kshatriya');
 await page.locator('#biodata-mangalDosha').selectOption('Partial (Saumya)');
 await next();
 // Step 5: Occupation & residence — Education and Monthly Income (INR)
 await page.locator('#biodata-education').selectOption('Engineering / B.E. / B.Tech');
 await page.locator('#biodata-occupation').selectOption('Employment');
 await page.locator('#biodata-monthlyIncome').selectOption('₹50,000 – ₹1,00,000');
 await next();
 // Step 6: Family & expectations
 await next();
 // Step 7: Photo & declaration
 await page.locator('#biodata-declarationDate').fill(today());
 await page.locator('#biodata-formFilledBy').fill(name);
 await page.locator('#biodata-relationship').selectOption('Father');
 await page.locator('input[name="declaration"]').check();
 await next();
 // Review shows all fields in the active language
 const preview=page.locator('.biodata-preview');
 await expect(preview).toBeVisible();
 for(const expected of language==='en'
  ? ['Maratha','96 Kuli Maratha','5 ft 6 in','No','Madhya','Dev','Kshatriya','Partial (Saumya)','Engineering / B.E. / B.Tech','₹50,000 – ₹1,00,000']
  : ['मराठा','९६ कुळी मराठा','५ फूट ६ इंच','नाही','मध्य','देव','क्षत्रिय','सौम्य मंगळ','अभियांत्रिकी (B.E. / B.Tech)','₹५०,००० – ₹१,००,०००']) {
  await expect(preview).toContainText(expected);
 }
 // Submit consent & verify PDF download succeeds
 await page.locator('input[name="sharingConsent"]').check();
 await page.route('**/api/enquiry', route => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ accepted: true }) }));
 const download=page.waitForEvent('download');
 await page.getByRole('button',{name:language==='mr'?mr['Submit']:'Submit',exact:true}).click();
 const pdfPath=`artifacts/categorized-fields-${language}.pdf`;
 await (await download).saveAs(pdfPath);
 expect(readFileSync(pdfPath).toString('latin1').match(/\/Type \/Page\b/g)).toHaveLength(2);
});

test('Other caste and sub-caste custom inputs, validation and database IDs', async ({page}) => {
 await page.goto('/enquiry');
 await page.getByRole('button',{name:'English',exact:true}).click();
 const next=()=>page.locator('.biodata-actions button[type="submit"]').click();
 await page.locator('#biodata-fullName').fill('Other Caste Fixture');
 await page.locator('#biodata-applicant').selectOption('Groom');
 await page.locator('#biodata-casteId').click();
 await page.getByRole('option',{name:'Other',exact:true}).click();
 await expect(page.locator('#biodata-casteOther')).toBeVisible();
 await expect(page.locator('#biodata-subCasteOther')).toBeVisible();
 await page.locator('#biodata-location').fill('Nagpur');
 await page.locator('#biodata-mobile').fill('9876543210');
 await next();
 await expect(page.locator('#biodata-casteOther-error')).toBeVisible();
 await page.locator('#biodata-casteOther').fill('Custom Community');
 await page.locator('#biodata-subCasteOther').fill('Custom Sub-Community');
 await next();
 await page.locator('#biodata-maritalStatus').selectOption('First Marriage'); await next();
 await page.locator('#biodata-dob').fill('1994-06-15'); await next();
 await next();
 await page.locator('#biodata-occupation').selectOption('Other'); await next();
 await next();
 await page.locator('#biodata-declarationDate').fill(today());
 await page.locator('#biodata-formFilledBy').fill('Other Caste Fixture');
 await page.locator('#biodata-relationship').selectOption('Father');
 await page.locator('input[name="declaration"]').check();
 await next();
 const preview=page.locator('.biodata-preview');
 await expect(preview).toContainText('Other: Custom Community');
 await expect(preview).toContainText('Other: Custom Sub-Community');
 // Verify schema and database payload structure with caste_id & sub_caste_id
 const parsed=biodataSchema.safeParse({...biodataDefaults,fullName:'Test User',applicant:'Groom',casteId:'maratha',subCasteId:'other',subCasteOther:'Custom Sub',location:'Pune',mobile:'9876543210',maritalStatus:'First Marriage',dob:'1994-06-15',occupation:'Other',declaration:true,declarationDate:today(),formFilledBy:'Test User',relationship:'Father'});
 expect(parsed.success).toBe(true);
 const payload=biodataDatabasePayload({...biodataDefaults,casteId:'maratha',subCasteId:'other',subCasteOther:'Custom Sub'});
 expect(payload.caste_id).toBe('maratha');
 expect(payload.sub_caste_id).toBe('other');
 expect(payload.sub_caste_custom).toBe('Custom Sub');
});
