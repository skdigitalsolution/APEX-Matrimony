import { useLanguage } from '../../i18n/useLanguage'
import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { homeContent, isApprovedImage } from '../../data/home';
import { Container } from '../ui/Container';
import { Ornament } from '../ui/Ornament';
import { Reveal } from '../common/Reveal';
import { HomePhoto } from '../common/HomePhoto';
export function HomeIntroduction() {
    const { t } = useLanguage();
    const content = homeContent.about;
    if (!content.enabled)
        return null;
    return <section id="introduction" className="home-introduction section-space" aria-labelledby="introduction-title"><Container>{""}<div className="intro-layout">{""}<Reveal className={`intro-visual ${isApprovedImage(content.image) ? 'intro-visual-photo' : ''}`}>{""}{t(isApprovedImage(content.image) ? <HomePhoto image={content.image} parallax/> : <div className="intro-fallback" aria-label={t("Decorative typography in place of pending wedding photography")}><Ornament centered/><div>{t(content.fallbackWords.map(word => <span key={word}>{t(word)}</span>))}</div><span className="intro-fallback-line" aria-hidden="true"/></div>)}{""}<span className="intro-corner" aria-hidden="true"/>{""}</Reveal>{""}<Reveal className="intro-copy"><p className="eyebrow">{t(content.eyebrow)}</p><h2 id="introduction-title">{t(content.title)}</h2><Ornament /><p className="intro-lead">{t(content.lead)}</p><p className="text-secondary">{t(content.description)}</p><Link className="text-link inline-flex min-h-12 items-center gap-3 mt-6" to={content.cta.to}>{t(content.cta.label)}<ArrowUpRight size={16} aria-hidden="true"/></Link></Reveal>{""}</div>{""}</Container></section>;
}

