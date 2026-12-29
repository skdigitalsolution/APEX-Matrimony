import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { homeContent } from '../../data/home'
import { useLanguage } from '../../i18n/useLanguage'
import { assetUrl } from '../../utils/assetUrl'
import './HomeHero.css'

function ResponsiveHeroBanner() {
  const { language } = useLanguage()
  const marathi = language === 'mr'
  const suffix = marathi ? '-mr' : ''
  useEffect(() => {
    // Warm the other language for the current viewport without downloading both sizes.
    const viewport = window.matchMedia('(max-width: 767px)')
    const preload = () => {
      const image = new Image()
      image.src = assetUrl(`images/hero/apex-${viewport.matches ? 'mobile' : 'desktop'}${marathi ? '' : '-mr'}.webp`)
    }
    const timer = window.setTimeout(preload, 1000)
    viewport.addEventListener('change', preload)
    return () => { window.clearTimeout(timer); viewport.removeEventListener('change', preload) }
  }, [marathi])
  return <div className="hero-banner-wrapper" data-language={language}>
    <picture>
      <source media="(max-width: 767px)" srcSet={assetUrl(`images/hero/apex-mobile${suffix}.webp`)} width="941" height="1672" />
      <img className="hero-banner" src={assetUrl(`images/hero/apex-desktop${suffix}.webp`)} width="1672" height="941" loading="eager" fetchPriority="high" alt={marathi ? 'Apex Bhagya: मोफत विवाह नोंदणी. आपली माहिती WhatsApp किंवा ईमेलद्वारे पाठवा.' : 'Apex Bhagya: free matrimonial registration. Send your biodata by WhatsApp or email.'} />
    </picture>
    <Link className="hero-banner-action hero-banner-register" to="/enquiry" aria-label={marathi ? 'मोफत नोंदणी करा' : 'Register for free'} />
    <a className="hero-banner-action hero-banner-whatsapp" href="https://wa.me/919969324544" aria-label={marathi ? 'WhatsApp वर संपर्क साधा' : 'Contact us on WhatsApp'} />
    <a className="hero-banner-action hero-banner-email" href="mailto:Apexbhagyavadhivarsuchakkendra94@gmail.com" aria-label={marathi ? 'ईमेल पाठवा' : 'Send us an email'} />
  </div>
}

export function HomeHero() {
  const { language } = useLanguage()
  if (!homeContent.hero.enabled) return null
  return <section aria-labelledby="home-title"><h1 id="home-title" className="sr-only">{language === 'mr' ? 'Apex Bhagya: मोफत विवाह नोंदणी — सुपर धमाका' : 'Apex Bhagya: Free Matrimonial Registration — Super Dhamaka'}</h1><p className="sr-only">{language === 'mr' ? 'आपली माहिती WhatsApp किंवा ईमेलद्वारे पाठवा आणि मोफत नोंदणी करा.' : 'Send your biodata by WhatsApp or email and register for free.'}</p><ResponsiveHeroBanner /></section>
}
