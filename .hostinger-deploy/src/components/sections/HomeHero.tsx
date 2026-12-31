import { useEffect } from 'react'
import { homeContent } from '../../data/home'
import { useLanguage } from '../../i18n/useLanguage'
import { assetUrl } from '../../utils/assetUrl'
import './HomeHero.css'

export function HomeHero() {
  const { language } = useLanguage()
  const marathi = language === 'mr'
  useEffect(() => {
    const image = new Image()
    const size = window.matchMedia('(max-width: 767px)').matches ? 'mobile' : 'desktop'
    image.src = assetUrl(`images/hero/responsive-${size}-${marathi ? 'en' : 'mr'}.webp`)
  }, [marathi])
  if (!homeContent.hero.enabled) return null
  return <section className="home-hero" aria-labelledby="home-title">
    <h1 id="home-title" className="sr-only">{marathi ? 'Apex Bhagya: मोफत विवाह नोंदणी — सुपर धमाका' : 'Apex Bhagya: Free Matrimonial Registration — Super Dhamaka'}</h1>
    <div className="hero-banner-wrapper" data-language={language}>
      <picture>
        <source media="(max-width: 767px)" srcSet={assetUrl(`images/hero/responsive-mobile-${language}.webp`)} width="941" height="1672" />
        <img className="hero-banner" src={assetUrl(`images/hero/responsive-desktop-${language}.webp`)} width="1672" height="941" loading="eager" fetchPriority="high" alt={marathi ? 'Apex Bhagya: मोफत वधू-वर नोंदणी सुपर धमाका. बायोडेटा व्हॉट्सॲप किंवा ईमेलवर पाठवा.' : 'Apex Bhagya free bride and groom registration Super Dhamaka. Send your biodata by WhatsApp or email.'} />
      </picture>
      <a className="hero-banner-action hero-banner-whatsapp" href="https://wa.me/919969324544" aria-label={marathi ? 'व्हॉट्सॲपवर संपर्क साधा' : 'Contact us on WhatsApp'} />
      <a className="hero-banner-action hero-banner-email" href="mailto:apexbhagyavadhuvarsuchak94@gmail.com" aria-label={marathi ? 'ईमेल पाठवा' : 'Send us an email'} />
      <a className="hero-banner-action hero-banner-website" href="https://www.apexbhagya.com" aria-label={marathi ? 'Apex Bhagya वेबसाइट' : 'Apex Bhagya website'} />
    </div>
  </section>
}
