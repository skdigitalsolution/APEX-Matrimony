import { useEffect } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, Check, Flower2 } from 'lucide-react'
import { useLanguage } from '../../i18n/useLanguage'
import { useReducedMotionPreference } from '../../hooks/useReducedMotionPreference'
import { BrandSignature } from '../../components/ui/BrandSignature'
import './thank-you.css'

export default function ThankYou() {
  const { t } = useLanguage()
  const { state } = useLocation()
  const reduced = useReducedMotionPreference()
  const confirmed = state?.submissionAccepted === true
  useEffect(() => {
    const previousTitle = document.title
    document.title = t('Thank You!') + ' | Apex Bhagya'
    let robots = document.querySelector<HTMLMetaElement>('meta[name="robots"]')
    const previous = robots?.content
    if (!robots) { robots = document.createElement('meta'); robots.name = 'robots'; document.head.appendChild(robots) }
    robots.content = 'noindex, nofollow'
    return () => { document.title = previousTitle; if (previous === undefined) robots.remove(); else robots.content = previous }
  }, [t])
  if (!confirmed) return <Navigate to="/enquiry" replace />
  return <section className="thank-you"><motion.div className="thank-you-card" initial={reduced ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduced ? 0 : .45 }}><BrandSignature localized/><motion.div className="thank-you-check" initial={reduced ? false : { scale: .85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: reduced ? 0 : .4, delay: reduced ? 0 : .15 }}><Check size={38} aria-hidden="true"/></motion.div><h1>{t('Thank You!')}</h1><p className="thank-you-lead">{t('Your registration has been successfully submitted.')}</p><div className="thank-you-ornament" aria-hidden="true"><span/><Flower2 size={20}/><span/></div><p className="thank-you-copy">{t('Thank you for choosing Apex Bhagya. We look forward to being a part of your journey towards a beautiful new beginning.')}</p><Link className="button button-primary mt-8" to="/">{t('Back to Home')}<ArrowRight size={18} aria-hidden="true"/></Link></motion.div></section>
}
