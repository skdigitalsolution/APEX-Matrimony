import { biodataSections, type BiodataValues } from '../data/biodata'
import type { Language } from '../i18n/context'
import { assetUrl } from './assetUrl'

export async function submitBiodata(values: BiodataValues, pdf: Blob, language: Language, submissionId: string, t: <T>(value: T) => T) {
  const content = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result).split(',')[1])
    reader.onerror = () => reject(new Error('PDF could not be read'))
    reader.readAsDataURL(pdf)
  })
  const response = await fetch(assetUrl('api/enquiry'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Idempotency-Key': submissionId },
    body: JSON.stringify({
      applicantName: String(values.fullName).trim(),
      formFilledBy: String(values.formFilledBy).trim(),
      relationship: values.relationship,
      relationshipOther: values.relationship === 'Other' ? String(values.relationshipOther).trim() : '',
      declaration: values.declaration,
      sharingConsent: values.sharingConsent,
      language,
      sections: biodataSections(values, t, language),
      pdf: content,
    }),
    signal: AbortSignal.timeout(45000),
  })
  if (!response.ok || (await response.json()).accepted !== true) throw new Error('Email submission failed')
}
