import { useLanguage } from '../../i18n/useLanguage'
import { useSearchParams } from 'react-router-dom';
import { pageContent } from '../../data/pages';
import { publishedServices } from '../../data/services';
import { clientConfig } from '../../config/client';
import { isApprovedImage } from '../../data/home';
import { verifiedMapUrl } from '../../utils/enquiry';
import { usePageMeta } from '../../hooks/usePageMeta';
import { InnerPageHero } from '../../components/sections/InnerPageHero';
import { ContactInformation } from '../../components/sections/ContactInformation';
import { EnquiryForm } from '../../components/sections/EnquiryForm';
import { Container } from '../../components/ui/Container';
import { Ornament } from '../../components/ui/Ornament';
import { HomePhoto } from '../../components/common/HomePhoto';
export default function Contact() {
    const { t } = useLanguage();
    const content = pageContent.contact;
    const [params] = useSearchParams();
    const service = publishedServices().find(item => item.id === params.get('service'));
    const requestedContext = params.get('context');
    const context = requestedContext === 'homepage' || requestedContext === 'consultation' ? requestedContext : 'general';
    const map = verifiedMapUrl(clientConfig.googleMapsEmbedUrl);
    usePageMeta(content.meta);
    return <><InnerPageHero {...content.hero}/><section className="section-space" aria-label={t("Contact and enquiry")}><Container><div className="contact-page-grid"><div className="contact-page-introduction"><p className="eyebrow">{t(content.introduction.eyebrow)}</p><h2>{t(content.introduction.title)}</h2><Ornament /><p className="mt-6 text-secondary">{t(content.introduction.description)}</p><div className="mt-8 border-t pt-8"><ContactInformation /></div>{t(isApprovedImage(content.image) && <HomePhoto image={content.image} className="contact-image mt-8"/>)}</div>{""}<EnquiryForm key={`${service?.id ?? 'general'}:${context}`} initialMessage={service?.enquiryMessage} initialServiceId={service?.id} context={context}/>{""}</div></Container></section>{t(map && <section className="pb-16" aria-label={t(content.mapTitle)}><Container><h2 className="mb-8">{t(content.mapTitle)}</h2><iframe title={t(content.mapTitle)} src={map} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="contact-map" allowFullScreen/></Container></section>)}</>;
}

