import { useLanguage } from '../../i18n/useLanguage'
import { pageContent } from '../../data/pages';
import { publishedServices } from '../../data/services';
import { usePageMeta } from '../../hooks/usePageMeta';
import { InnerPageHero } from '../../components/sections/InnerPageHero';
import { EditorialContentSection } from '../../components/sections/EditorialContentSection';
import { ServiceListing } from '../../components/sections/ServiceListing';
import { PageFaq } from '../../components/sections/PageFaq';
import { PageCTA } from '../../components/sections/PageCTA';
export default function Services() {
    const { t } = useLanguage();
    const content = pageContent.services;
    const services = publishedServices();
    usePageMeta(content.meta);
    return <><InnerPageHero {...content.hero} variant="dark"/><EditorialContentSection id="services-introduction" {...content.introduction}/>{""}<ServiceListing items={services}/>{""}{t(services.length === 0 && <EditorialContentSection id="service-enquiries" title={t(content.availability.title)} paragraphs={[content.availability.description]} tone="beige"/>)}{""}<PageFaq ids={content.faqIds}/><PageCTA {...content.cta}/></>;
}

