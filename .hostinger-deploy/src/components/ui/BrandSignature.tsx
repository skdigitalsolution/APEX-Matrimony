import { useLanguage } from '../../i18n/useLanguage'
import './BrandSignature.css'

export function BrandSignature({ localized = false }: { localized?: boolean }) {
  const { language, t } = useLanguage()
  const marathi = localized && language === 'mr'
  return <span className="brand-signature" lang={marathi ? 'mr' : 'en'}><span className="brand-signature-text">{marathi ? t('APEX BHAGYA') : 'Apex Bhagya'}</span><svg className="brand-signature-underline" viewBox="0 0 220 18" aria-hidden="true"><path d="M8 14 C55 4 135 0 210 7" fill="none" stroke="#d4af37" strokeWidth="1.5" strokeLinecap="round"/></svg></span>
}
