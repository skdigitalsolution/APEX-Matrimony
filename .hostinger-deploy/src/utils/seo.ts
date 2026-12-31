import type { PageMeta } from '../data/pages'

const translations: Record<string, string> = {
  'Apex Bhagya | Marathi Matrimony & Free Registration 2027': 'Apex Bhagya | मराठी विवाह आणि मोफत नोंदणी २०२७',
  'Find a suitable life partner with Apex Bhagya, a Maharashtrian matrimonial service. Free matrimonial registration for 2027.': 'Apex Bhagya या महाराष्ट्रीय विवाह संस्थेसोबत योग्य जीवनसाथी शोधा. २०२७ साठी मोफत विवाह नोंदणी.',
  'About Apex Bhagya | Maharashtrian Matrimonial Services': 'Apex Bhagya विषयी | महाराष्ट्रीय विवाह सेवा',
  'Learn about Apex Bhagya and its Maharashtrian matrimonial services for marriage and remarriage.': 'विवाह आणि पुनर्विवाहासाठी Apex Bhagya च्या महाराष्ट्रीय विवाह सेवांची माहिती मिळवा.',
  'Free Matrimonial Registration 2027 | Apex Bhagya': 'मोफत विवाह नोंदणी २०२७ | Apex Bhagya',
  'Register with Apex Bhagya for free matrimonial services in 2027. Prepare and review your biodata online.': '२०२७ मध्ये Apex Bhagya च्या मोफत विवाह सेवांसाठी नोंदणी करा. आपली माहिती ऑनलाइन तयार करून तपासा.',
}
export function localizeMeta(meta: PageMeta, language: string): PageMeta {
  return language === 'mr' ? { title: translations[meta.title] ?? meta.title, description: translations[meta.description] ?? meta.description } : meta
}

// VITE_SITE_URL is the verified full public base URL, including any deployment subdirectory.
export function publicSiteUrl(value: string | undefined): URL | null {
  if (!value) return null
  try {
    const url = new URL(value)
    if (url.protocol !== 'https:' || url.search || url.hash || url.username || url.password) return null
    url.pathname = `${url.pathname.replace(/\/+$/, '')}/`
    return url
  } catch { return null }
}
