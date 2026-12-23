export type EnquiryValues = { fullName: string; mobile: string; email: string; message: string; consent: boolean; serviceId?: string }
export type EnquiryErrors = Partial<Record<keyof EnquiryValues, string>>
export const emptyEnquiry: EnquiryValues = { fullName: '', mobile: '', email: '', message: '', consent: false }
export function validWhatsappNumber(number: string | null | undefined): number is string {
  return Boolean(number && /^[1-9]\d{6,14}$/.test(number))
}
export function indianMobile(value: string): string | null {
  const text = value.trim()
  if (!/^(?:\+91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}$/.test(text)) return null
  const digits = text.replace(/\D/g, '')
  return digits.length === 10 ? `+91${digits}` : `+${digits}`
}
export function validateEnquiry(values: EnquiryValues): EnquiryErrors {
  const errors: EnquiryErrors = {}
  const name = values.fullName.trim()
  if (name.length < 2 || name.length > 100) errors.fullName = 'Enter your full name, between 2 and 100 characters.'
  const phone = values.mobile.trim()
  if (!indianMobile(phone)) errors.mobile = 'Enter a valid 10-digit Indian mobile number starting with 6–9, optionally prefixed with +91.'
  if (values.email.trim() && (values.email.trim().length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim()))) errors.email = 'Enter a valid email address or leave this field blank.'
  if (values.message.trim().length < 10 || values.message.trim().length > 2000) errors.message = 'Enter an enquiry message between 10 and 2,000 characters.'
  if (!values.consent) errors.consent = 'Please give consent before continuing to WhatsApp.'
  return errors
}
export function whatsappUrl(number: string | null | undefined, message = ''): string | null {
  if (!validWhatsappNumber(number)) return null
  return `https://wa.me/${number}${message ? `?text=${encodeURIComponent(message)}` : ''}`
}
export type EnquiryContext = 'general' | 'homepage' | 'service' | 'consultation'
export const enquiryMessages: Record<EnquiryContext, string> = {
  general: 'Hello Apex Matrimony, I would like to make an enquiry.',
  homepage: 'Hello Apex Matrimony, I visited your website and would like to know more.',
  service: 'Hello Apex Matrimony, I would like information about your matrimonial services.',
  consultation: 'Hello Apex Matrimony, I would like to enquire about a consultation.',
}
export function contextWhatsappUrl(number: string | null | undefined, context: EnquiryContext = 'general', serviceTitle?: string, translate: (value: string) => string = value => value): string | null {
  return whatsappUrl(number, context === 'service' && serviceTitle ? `${translate(enquiryMessages.service)}\n${translate('Service')}: ${translate(serviceTitle.trim())}` : translate(enquiryMessages[context]))
}
export function enquiryWhatsappUrl(number: string | null | undefined, values: EnquiryValues, serviceTitle?: string, context: EnquiryContext = 'general', translate: (value: string) => string = value => value): string | null {
  if (Object.keys(validateEnquiry(values)).length > 0) return null
  const lines = [
    translate('Matrimony enquiry'),
    translate(enquiryMessages[context]),
    ...(serviceTitle ? [`${translate('Service')}: ${translate(serviceTitle.trim())}`] : []),
    `${translate('Full name')}: ${values.fullName.trim()}`,
    `${translate('Mobile')}: ${indianMobile(values.mobile)}`,
    ...(values.email.trim() ? [`${translate('Email')}: ${values.email.trim()}`] : []),
    '', values.message.trim(),
  ]
  return whatsappUrl(number, lines.join('\n'))
}
export function phoneUrl(value: string | null | undefined): string | null {
  if (!value || !/^\+?[\d ()-]+$/.test(value.trim())) return null
  const compact = value.replace(/[ ()-]/g, '')
  return /^\+?[1-9]\d{6,14}$/.test(compact) ? `tel:${compact}` : null
}
export function emailUrl(value: string | null | undefined): string | null {
  const email = value?.trim()
  return email && email.length <= 254 && /^[^\s@?&#%]+@[^\s@?&#%]+\.[^\s@?&#%]+$/.test(email) ? `mailto:${email}` : null
}
export function directionsUrl(value: string | null | undefined): string | null {
  if (!value) return null
  try {
    const url = new URL(value)
    if (url.protocol !== 'https:' || url.username || url.password || url.port) return null
    return ((['www.google.com', 'maps.google.com', 'google.com'].includes(url.hostname) && /^\/maps(?:\/|$)/.test(url.pathname)) || (url.hostname === 'maps.app.goo.gl' && url.pathname.length > 1)) ? url.href : null
  } catch { return null }
}
export function verifiedMapUrl(value: string | null | undefined): string | null {
  if (!value) return null
  try {
    const url = new URL(value)
    return url.protocol === 'https:' && ['www.google.com', 'maps.google.com'].includes(url.hostname) && /^\/maps\/embed(?:\/|$)/.test(url.pathname) ? url.href : null
  } catch { return null }
}
