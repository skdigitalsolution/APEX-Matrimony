import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { test } from 'node:test'
import { createEnquiryHandler } from './enquiry.mjs'
import { clientConfig } from '../src/config/client.ts'
import { biodataFilename } from '../src/utils/biodataFilename.ts'
import { PDFDocument } from 'pdf-lib'

const env = { RESEND_API_KEY: 'test-secret', ENQUIRY_FROM: 'Enquiries <test@example.test>', ENQUIRY_ORIGIN: 'https://example.test' }
const fixturePdf = await PDFDocument.create()
fixturePdf.addPage().drawText('TEST FIXTURE ONLY')
const pdf = Buffer.from(await fixturePdf.save()).toString('base64')
const valid = { applicantName: 'Applicant Name', formFilledBy: 'Roshan Pawar', relationship: 'Father', relationshipOther: '', declaration: true, sharingConsent: true, language: 'en', pdf }

async function fixture(t, options = {}) {
  const calls = []
  const handler = createEnquiryHandler({ env, send: async (url, request) => { calls.push({ url, ...request, body: JSON.parse(request.body) }); return Response.json({ id: 'test-only' }) }, ...options })
  const server = createServer((req, res) => void handler(req, res))
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  t.after(() => new Promise(resolve => server.close(resolve)))
  const post = (data = valid, headers = {}) => fetch(`http://127.0.0.1:${server.address().port}/api/enquiry`, {
    method: 'POST', headers: { Origin: env.ENQUIRY_ORIGIN, 'Content-Type': 'application/json', 'Idempotency-Key': 'test-enquiry-request-1234', ...headers }, body: JSON.stringify(data),
  })
  return { calls, post }
}

test('applicant filenames retain Marathi and remove filesystem control characters', () => {
  assert.equal(biodataFilename(' Applicant Name '), 'Applicant Name_Matrimonial_Enquiry.pdf')
  assert.equal(biodataFilename('नमुना अर्जदार'), 'नमुना अर्जदार_Matrimonial_Enquiry.pdf')
  assert.equal(biodataFilename('A/B:C\\D?'), 'ABCD_Matrimonial_Enquiry.pdf')
})

test('sends the exact PDF to the configured owner with applicant filename and filler details', async t => {
  const { post, calls } = await fixture(t)
  assert.equal((await post({ ...valid, to: 'tampered@example.test', filename: 'Roshan.pdf' })).status, 200)
  assert.equal(calls.length, 1)
  assert.deepEqual(calls[0].body.to, [clientConfig.email])
  assert.equal(calls[0].body.attachments[0].filename, 'Applicant Name_Matrimonial_Enquiry.pdf')
  assert.equal(calls[0].body.attachments[0].content, pdf)
  assert.match(calls[0].body.text, /Form Filled By: Roshan Pawar\nRelationship: Father/)
  assert.equal(calls[0].headers['Idempotency-Key'], 'test-enquiry-request-1234')
})

test('includes custom relationships and Marathi email text', async t => {
  const { post, calls } = await fixture(t)
  assert.equal((await post({ ...valid, applicantName: 'नमुना अर्जदार', relationship: 'Other', relationshipOther: 'Family friend', language: 'mr' })).status, 200)
  assert.match(calls[0].body.text, /अर्ज भरणारी व्यक्ती: Roshan Pawar\nनाते: Family friend/)
  assert.equal(calls[0].body.attachments[0].filename, 'नमुना अर्जदार_Matrimonial_Enquiry.pdf')
})

test('rejects missing consents, invalid relationship, empty filler and non-PDF attachments', async t => {
  for (const patch of [{ sharingConsent: false }, { declaration: false }, { relationship: 'Other', relationshipOther: ' ' }, { relationship: 'Invalid' }, { formFilledBy: ' ' }, { pdf: Buffer.from('not a pdf').toString('base64') }]) {
    const { post, calls } = await fixture(t)
    assert.equal((await post({ ...valid, ...patch })).status, 400)
    assert.equal(calls.length, 0)
  }
})

test('fails closed for missing configuration or foreign origin and reports provider failures', async t => {
  const missing = await fixture(t, { env: { ...env, RESEND_API_KEY: '' } })
  assert.equal((await missing.post()).status, 503)
  assert.equal(missing.calls.length, 0)
  const origin = await fixture(t)
  assert.equal((await origin.post(valid, { Origin: 'https://other.test' })).status, 403)
  assert.equal(origin.calls.length, 0)
  const failed = await fixture(t, { send: async () => Response.json({ error: 'test error' }, { status: 500 }) })
  assert.equal((await failed.post()).status, 502)
})

test('bounds repeated requests', async t => {
  const { post, calls } = await fixture(t)
  for (let i = 0; i < 5; i++) assert.equal((await post()).status, 200)
  assert.equal((await post()).status, 429)
  assert.equal(calls.length, 5)
})

test('emails a combined biodata and Kundli PDF unchanged and rejects corrupted PDFs', async t => {
  const combined = await PDFDocument.create()
  for (const text of ['Biodata page 1', 'Biodata page 2', 'Kundli page 1', 'Kundli page 2']) combined.addPage().drawText(text)
  const attachment = Buffer.from(await combined.save()).toString('base64')
  const { post, calls } = await fixture(t)
  assert.equal((await post({ ...valid, pdf: attachment })).status, 200)
  assert.equal(calls[0].body.attachments[0].content, attachment)
  assert.equal((await PDFDocument.load(Buffer.from(calls[0].body.attachments[0].content, 'base64'))).getPageCount(), 4)
  assert.equal((await post({ ...valid, pdf: Buffer.from('%PDF-1.7\ncorrupted\n%%EOF').toString('base64') })).status, 400)
  assert.equal(calls.length, 1)
})
 