import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { homeContent, isApprovedImage } from '../../data/home'
import { useLanguage } from '../../i18n/useLanguage'
import { HomePhoto } from '../common/HomePhoto'
import { Reveal } from '../common/Reveal'
import { Container } from '../ui/Container'
import { Ornament } from '../ui/Ornament'
import './HomeIntroduction.css'

export function HomeIntroduction() {
  const { t } = useLanguage()
  const content = homeContent.about
  if (!content.enabled) return null
  return <section id="introduction" className="home-introduction section-space" aria-labelledby="introduction-title"><Container><div className="intro-layout"><Reveal className={`intro-visual ${isApprovedImage(content.image) ? 'intro-visual-photo' : ''}`}>{isApprovedImage(content.image) && <HomePhoto image={content.image} parallax/>}<span className="intro-corner" aria-hidden="true"/></Reveal><Reveal className="intro-copy"><h2 id="introduction-title">{t('About')}</h2><Ornament/><p className="intro-lead">{t('Building meaningful connections for a beautiful future.')}</p><p className="text-secondary">{t('With a focus on traditional values, family relationships and mutual compatibility, we aim to make your matrimonial journey simple and meaningful.')}</p><p className="intro-offer">{t('Free Registration for 2027')}</p><Link className="text-link inline-flex min-h-12 items-center gap-3 mt-5" to="/about">{t('Read More')}<ArrowUpRight size={16} aria-hidden="true"/></Link></Reveal></div></Container></section>
}
