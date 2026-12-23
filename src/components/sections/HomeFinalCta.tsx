import { useLanguage } from '../../i18n/useLanguage'
import { ArrowUpRight, MessageCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { clientConfig } from '../../config/client';
import { homeContent, isApprovedImage } from '../../data/home';
import { HomePhoto } from '../common/HomePhoto';
import { Container } from '../ui/Container';
import { Ornament } from '../ui/Ornament';
import { Reveal } from '../common/Reveal';
import { contextWhatsappUrl } from '../../utils/enquiry';
import { trackContact } from '../../utils/analytics';
export function HomeFinalCta() {
    const { t } = useLanguage();
    const content = homeContent.finalCta;
    const whatsapp = contextWhatsappUrl(clientConfig.whatsapp, 'homepage', undefined, t);
    if (!content.enabled)
        return null;
    return <section className="home-final-cta cta-photographic" aria-labelledby="final-cta-title">{t(isApprovedImage(content.image) && <HomePhoto image={content.image} className="cta-photo"/>)}<Container className="relative z-10"><Reveal>{""}<Ornament centered/><p className="eyebrow">{t(content.eyebrow)}</p><h2 id="final-cta-title">{t(content.title)}</h2><p className="cta-description">{t(content.description)}</p>{""}<div className="mt-8 flex flex-wrap items-center justify-center gap-4"><Link className="button hero-primary" to={content.to}>{t(content.label)}<ArrowUpRight size={16} aria-hidden="true"/></Link>{t(whatsapp && <a className="button cta-whatsapp" href={whatsapp} onClick={() => trackContact('whatsapp_click', 'homepage')} target="_blank" rel="noopener noreferrer">{t(content.whatsappLabel)}<MessageCircle size={18} aria-hidden="true"/><span className="sr-only">{t(" (opens in a new tab)")}</span></a>)}</div>{""}</Reveal></Container></section>;
}

