import { motion } from 'framer-motion'
import { ArrowUpRight, Flower2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { fadeUp, headingReveal, imageMask, staggerReveal } from '../../config/motion'
import { homeContent } from '../../data/home'
import { useReducedMotionPreference } from '../../hooks/useReducedMotionPreference'
import { useLanguage } from '../../i18n/useLanguage'
import { assetUrl } from '../../utils/assetUrl'
import { BrandSignature } from '../ui/BrandSignature'
import './HomeHero.css'

export function HomeHero() {
  const { t, language } = useLanguage()
  const reduced = useReducedMotionPreference()
  if (!homeContent.hero.enabled) return null

  return (
    <section className="registration-hero" aria-labelledby="home-title">
      <div className="registration-hero-inner">
        <motion.div className="registration-hero-image" initial={reduced ? false : 'hidden'} animate="visible" variants={reduced ? undefined : imageMask}>
          <picture><source media="(max-width: 767px)" srcSet={assetUrl('images/wedding/registration-hands-mobile.webp')} /><img src={assetUrl('images/wedding/registration-hands-desktop.webp')} alt={t('Bride and groom holding hands in traditional wedding attire')} width="1024" height="1536" fetchPriority="high" /></picture>
        </motion.div>
        <div className="registration-hero-panel">
          <motion.div className="registration-hero-frame" initial={reduced ? false : 'hidden'} animate="visible" variants={reduced ? undefined : staggerReveal}>
            <motion.svg className="registration-hero-arch" viewBox="0 0 600 700" preserveAspectRatio="none" aria-hidden="true" initial={reduced ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8 }}><defs><linearGradient id="arch-fade" x1="0" y1="0" x2="0" y2="1"><stop offset="75%" stopColor="#B58A35"/><stop offset="100%" stopColor="#B58A35" stopOpacity="0"/></linearGradient></defs><path d="M28 690 L28 205 C28 175 48 162 80 149 C122 132 135 97 163 88 C197 77 221 80 244 52 C259 34 282 19 300 12 C318 19 341 34 356 52 C379 80 403 77 437 88 C465 97 478 132 520 149 C552 162 572 175 572 205 L572 690" fill="none" stroke="url(#arch-fade)" strokeWidth="1.5" vectorEffect="non-scaling-stroke"/></motion.svg>
            <motion.div variants={reduced ? undefined : fadeUp}><BrandSignature localized /></motion.div>
            <motion.h1 id="home-title" variants={reduced ? undefined : staggerReveal}>
              <motion.span className="registration-hero-free" variants={reduced ? undefined : headingReveal}>{t('FREE')}</motion.span>
              <motion.span className="registration-hero-heading" variants={reduced ? undefined : headingReveal}>{language === 'en' ? <>MATRIMONIAL<br />REGISTRATION</> : t('MATRIMONIAL REGISTRATION')}</motion.span>
            </motion.h1>
            <div className="registration-hero-ornament" aria-hidden="true"><span /><Flower2 size={19} strokeWidth={1} /><span /></div>
            <motion.p className="registration-hero-description" variants={reduced ? undefined : fadeUp}>{t('Take the first step towards finding your perfect life partner.')}</motion.p>
            <motion.div variants={reduced ? undefined : fadeUp}><Link className="registration-hero-cta" to="/enquiry">{t('Register for Free')}<ArrowUpRight size={17} aria-hidden="true" /></Link></motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
