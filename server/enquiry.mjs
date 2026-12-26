import { clientConfig } from '../src/config/client.ts'
import { biodataFilename } from '../src/utils/biodataFilename.ts'
import { PDFDocument } from 'pdf-lib'

const maxBody = 15 * 1024 * 1024
const relationships = ['Self', 'Father', 'Mother', 'Brother', 'Sister', 'Uncle', 'Maternal Uncle', 'Aunt', 'Guardian', 'Relative', 'Other']
const marathiRelationships = ['स्वतः', 'वडील', 'आई', 'भाऊ', 'बहीण', 'काका', 'मामा', 'काकू', 'पालक', 'नातेवाईक', 'इतर']
const singleLine = (value, max = 200) => typeof value === 'string' && value.trim().length > 0 && value.length <= max && !/\p{Cc}/u.test(value)

// Only the configured owner can receive enquiries; credentials never enter the browser bundle.
export function createEnquiryHandler({ env = process.env, send = fetch, now = Date.now } = {}) {
  const requests = new Map()
  return async function enquiry(request, response) {
    const reply = (status, body) => {
      response.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' })
      response.end(JSON.stringify(body))
    }
    if (request.method !== 'POST') return reply(405, { accepted: false })
    if (!env.ENQUIRY_ORIGIN || request.headers.origin !== env.ENQUIRY_ORIGIN) return reply(403, { accepted: false })
    if (!env.RESEND_API_KEY || !singleLine(env.ENQUIRY_FROM) || !clientConfig.email) return reply(503, { accepted: false })
    if (!request.headers['content-type']?.startsWith('application/json')) return reply(415, { accepted: false })
    const key = request.headers['idempotency-key']
    if (typeof key !== 'string' || !/^[a-zA-Z0-9-]{16,100}$/.test(key)) return reply(400, { accepted: false })
    const address = request.socket.remoteAddress ?? 'unknown'
    const timestamp = now()
    for (const [ip, entry] of requests) if (timestamp - entry.start > 60000) requests.delete(ip)
    const entry = requests.get(address) ?? { start: timestamp, count: 0 }
    if (entry.count >= 5 || (!requests.has(address) && requests.size >= 10000)) return reply(429, { accepted: false })
    entry.count++; requests.set(address, entry)
    try {
      let length = 0
      const chunks = []
      for await (const chunk of request) {
        length += chunk.length
        if (length > maxBody) return reply(413, { accepted: false })
        chunks.push(chunk)
      }
      let data
      try { data = JSON.parse(Buffer.concat(chunks).toString('utf8')) }
      catch { return reply(400, { accepted: false }) }
      if (!data || !singleLine(data.applicantName, 100) || !singleLine(data.formFilledBy) || !relationships.includes(data.relationship)
        || (data.relationship === 'Other' && !singleLine(data.relationshipOther))
        || data.declaration !== true || data.sharingConsent !== true || !['en', 'mr'].includes(data.language)
        || typeof data.pdf !== 'string' || data.pdf.length % 4 !== 0 || !/^[A-Za-z0-9+/]+={0,2}$/.test(data.pdf)) return reply(400, { accepted: false })
      const pdf = Buffer.from(data.pdf, 'base64')
      if (pdf.length > 10 * 1024 * 1024 || pdf.subarray(0, 5).toString() !== '%PDF-' || !pdf.subarray(-1024).includes(Buffer.from('%%EOF'))) return reply(400, { accepted: false })
      try {
        const document = await PDFDocument.load(pdf, { throwOnInvalidObject: true, updateMetadata: false })
        if (!document.getPageCount()) return reply(400, { accepted: false })
        const validation = await PDFDocument.create()
        await validation.copyPages(document, document.getPageIndices())
      } catch { return reply(400, { accepted: false }) }
      const relationship = data.relationship === 'Other' ? data.relationshipOther.trim() : data.relationship
      const text = data.language === 'mr'
        ? `विवाहविषयक चौकशी\n\nउमेदवाराचे संपूर्ण नाव: ${data.applicantName.trim()}\nअर्ज भरणारी व्यक्ती: ${data.formFilledBy.trim()}\nनाते: ${data.relationship === 'Other' ? relationship : marathiRelationships[relationships.indexOf(relationship)]}\n\nविवाहविषयक माहितीची पीडीएफ जोडली आहे.`
        : `Matrimonial Enquiry\n\nApplicant Full Name: ${data.applicantName.trim()}\nForm Filled By: ${data.formFilledBy.trim()}\nRelationship: ${relationship}\n\nThe matrimonial enquiry PDF is attached.`
      const result = await send('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json', 'Idempotency-Key': key },
        body: JSON.stringify({
          from: env.ENQUIRY_FROM,
          to: [clientConfig.email],
          subject: `Matrimonial Enquiry — ${data.applicantName.trim()}`,
          text,
          attachments: [{ filename: biodataFilename(data.applicantName), content: data.pdf, content_type: 'application/pdf' }],
        }),
        signal: AbortSignal.timeout(30000),
      })
      if (!result.ok || typeof (await result.json()).id !== 'string') return reply(502, { accepted: false })
      return reply(200, { accepted: true })
    } catch {
      // Do not log submitted personal data, attachments or provider credentials.
      return reply(502, { accepted: false })
    }
  }
}
