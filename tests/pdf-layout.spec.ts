import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { biodataDefaults, biodataFields, biodataSections, today } from '../src/data/biodata';
import { mr } from '../src/i18n/mr';
for(const language of ['en','mr'] as const) for(const long of [false,true]) test(`PDF all visible fields ${language} ${long?'continuation':'two pages'}`, async({page})=>{
 await page.goto('/enquiry');
 const values={...biodataDefaults};
 for(const field of biodataFields.flat()) values[field.name]=field.options?.[0] ?? `Sample ${field.name}`;
 Object.assign(values,{fullName:language==='en'?'Synthetic Test Applicant':'नमुना अर्जदार चाचणी',applicant:'Bride',mobile:'9876543210',email:'fixture@example.test',dob:'1995-01-01',height:'170',childrenCount:'2',maritalStatus:'Divorced',children:'Yes',occupation:'Employment',birthTime:'10:30',declarationDate:today(),declaration:true});
 values.acknowledgement=values.fullName;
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
 for(const section of biodataSections(values,t))for(const row of section.rows)expect(rendered.replace(/\s+/g,' ')).toContain(row.value.replace(/\s+/g,' '));
});
