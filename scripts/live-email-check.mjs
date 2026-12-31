import { PDFDocument } from 'pdf-lib'
import { randomUUID } from 'node:crypto'
const doc = await PDFDocument.create()
doc.addPage().drawText('TEST ONLY - Apex Bhagya email delivery test')
const pdf = Buffer.from(await doc.save()).toString('base64')
const names = ['Basic information', 'Marital status', 'Personal information', 'Horoscope details', 'Occupation and residence', 'Family and expectations', 'Photo and declaration']
const sections = names.map((title, i) => ({ title, rows: [{ label: 'Test field', value: `Synthetic test value ${i + 1}` }] }))
const data = { applicantName: 'TEST ONLY Delivery Check', formFilledBy: 'Test only', relationship: 'Self', relationshipOther: '', declaration: true, sharingConsent: true, language: 'en', sections, pdf }
const response = await fetch('https://apexbhagya.com/api/enquiry', { method: 'POST', headers: { Origin: 'https://apexbhagya.com', 'Content-Type': 'application/json', 'Idempotency-Key': randomUUID() }, body: JSON.stringify(data), signal: AbortSignal.timeout(45000) })
console.log('HTTP', response.status, await response.text())
process.exitCode = response.ok ? 0 : 1
