import { useLanguage } from '../../i18n/useLanguage'
import { useReducedMotionPreference } from '../../hooks/useReducedMotionPreference';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { homeContent, isApprovedImage } from '../../data/home';
import { fadeUp, headingReveal, staggerReveal } from '../../config/motion';
import { Container } from '../ui/Container';
import { Ornament } from '../ui/Ornament';
import { HomePhoto } from '../common/HomePhoto';
export function HomeHero() {
    const { t } = useLanguage();
    const content = homeContent.hero;
    const reduced = useReducedMotionPreference();
    const hasImage = isApprovedImage(content.image);
    if (!content.enabled)
        return null;
    return <section className={`home-hero ${hasImage ? 'has-image' : 'has-fallback'}`} aria-labelledby="home-title">{""}{t(hasImage && <HomePhoto image={content.image!} mobileImage={isApprovedImage(content.mobileImage) ? content.mobileImage : undefined} priority cinematic className="hero-photo"/>)}{""}{t(!hasImage && <div className="hero-fallback" aria-hidden="true"><div className="hero-arch"><span className="hero-arch-rule"/><span className="hero-monogram">{t("A")}</span><Ornament centered/><span className="hero-fallback-label">{t(content.fallbackLabel)}</span></div></div>)}{""}<Container className="relative z-10">{""}<motion.div className="hero-content" initial={reduced ? false : 'hidden'} animate="visible" variants={reduced ? undefined : staggerReveal}>{""}<motion.p variants={reduced ? undefined : fadeUp} className="hero-eyebrow">{t(content.eyebrow)}<span aria-hidden="true"/></motion.p>{""}<motion.h1 id="home-title" variants={reduced ? undefined : staggerReveal}>{t(content.titleLines.map(line => <motion.span variants={reduced ? undefined : headingReveal} key={line}>{t(line)}{t(' ')}</motion.span>))}</motion.h1>{""}<motion.p variants={reduced ? undefined : fadeUp} className="hero-description">{t(content.description)}</motion.p>{""}<motion.div variants={reduced ? undefined : fadeUp} className="hero-actions">{""}<div><Link className="button hero-primary" to={content.primary.to}>{t(content.primary.label)}<ArrowUpRight size={16} aria-hidden="true"/></Link></div>{""}<Link className="hero-secondary" to={content.secondary.to}>{t(content.secondary.label)}<ArrowUpRight size={16} aria-hidden="true"/></Link>{""}</motion.div>{""}</motion.div>{""}<div className="hero-bottom"><div><p>{t(content.footnote)}</p>{t(hasImage && <p className="mt-1">{t("AI-generated wedding inspiration")}</p>)}</div>{t(homeContent.about.enabled && <a href="#introduction" aria-label={t("Discover Apex Matrimony")} className="hero-scroll"><ArrowDown size={18} aria-hidden="true"/></a>)}</div>{""}</Container>{""}</section>;
}

