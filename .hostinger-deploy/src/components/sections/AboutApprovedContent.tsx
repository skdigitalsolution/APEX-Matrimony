import { Link } from 'react-router-dom'
import { ArrowUpRight, Phone } from 'lucide-react'
import { useLanguage } from '../../i18n/useLanguage'
import { Ornament } from '../ui/Ornament'
import './AboutApprovedContent.css'

export function AboutIntroductionCopy() {
  const { t } = useLanguage()
  return <><h2>{t('Welcome to Apex Bhagya')}</h2><Ornament /><p className="editorial-lead mt-6">{t('Building meaningful connections for a beautiful future.')}</p><p className="mt-4 text-secondary">{t('Apex Bhagya is a matrimonial service dedicated to helping individuals and families find suitable life partners. We bring together profiles of Maharashtrian brides and grooms from Hindu communities, including GSB, Maratha, Brahmin and OBC communities.')}</p><p className="mt-4 text-secondary">{t('With a focus on traditional values, family relationships and mutual compatibility, we aim to make your matrimonial journey simple and meaningful.')}</p></>
}

export function AboutOfferAndContact({ compact = false }: { compact?: boolean }) {
  const { t } = useLanguage()
  return <div className={compact ? 'mt-8 border-t border-gold pt-8' : 'about-offer-grid'}>
    <div className="about-offer-card">
      <h2>{t('Free Registration for 2027')}</h2>
      <p className="mt-4">{t('Start your journey towards finding a suitable life partner with absolutely free matrimonial registration throughout 2027.')}</p>
      <p className="mt-3 text-sm">{t('Free registration applies only to registration.')}</p>
      <Link className="button hero-primary mt-6" to="/enquiry">{t('Register for Free')}<ArrowUpRight size={17} aria-hidden="true" /></Link>
    </div>
    <div className="about-contact-card">
      <h2>{t('Get in Touch')}</h2><Ornament />
      <p className="mt-4 text-secondary">{t('For enquiries, assistance, suggestions or feedback, feel free to contact us.')}</p>
      <p className="mt-4">{t('Contact Person:')} {t('Avinash Wakade')}</p>
      <p>{t('Mobile:')} <a className="text-link inline-flex min-h-12 items-center gap-2" href="tel:+919969324544"><Phone size={16} aria-hidden="true"/>+91 99693 24544</a></p>
    </div>
  </div>
}
