import { trackContact } from '../../utils/analytics'
import { useLanguage } from '../../i18n/useLanguage'
import { ArrowUpRight, Flower2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { homeContent, isApprovedImage, isPublished } from '../../data/home';
import { Container } from '../ui/Container';
import { SectionHeading } from '../ui/SectionHeading';
import { FeatureCard, SuccessStoryCard, TestimonialCard } from '../ui/Cards';
import { Accordion } from '../ui/Accordion';
import { HomePhoto } from '../common/HomePhoto';
import { Reveal } from '../common/Reveal';
import { assetUrl } from '../../utils/assetUrl';
import { publishedFaqs } from '../../data/faqs';
import { publishedServices } from '../../data/services';
import { approvedStories, approvedTestimonials, uniqueApprovedImages } from '../../utils/publication';
import { WeddingGallery } from '../ui/WeddingGallery';
export function HomeServices() {
    const { t } = useLanguage();
    const content = homeContent.services;
    const services = publishedServices();
    if (services.length === 0)
        return null;
    return <section className="section-space home-services" aria-label={t("Bhagya services")}><Container><SectionHeading eyebrow={content.eyebrow} title={t(content.title)}/><div className="home-service-grid mt-10">{t(services.map(item => <Reveal key={item.title}><article className="home-service"><div className="service-visual">{t(isApprovedImage(item.image) ? <HomePhoto image={item.image}/> : <Flower2 aria-hidden="true" size={36}/>)}</div><h3>{t(item.title)}</h3><p className="mt-3 text-secondary">{t(item.description)}</p><Link className="text-link inline-flex min-h-12 items-center gap-3 mt-3" onClick={() => trackContact('service_enquiry_click', 'homepage')} to={`/enquiry?service=${encodeURIComponent(item.id)}`}>{t("Enquire about ")}{t(item.title)}<ArrowUpRight size={16} aria-hidden="true"/></Link></article></Reveal>))}</div></Container></section>;
}
export function HomeProcess() {
    const { t } = useLanguage();
    const content = homeContent.process;
    if (!isPublished(content))
        return null;
    return <section className="section-space bg-beige/40" aria-label={t("How it works")}><Container><SectionHeading eyebrow={content.eyebrow} title={t(content.title)}/><ol className="home-process mt-12">{t(content.items.map((item, index) => <li key={item.title}><Reveal><span className="process-number">{t(String(index + 1).padStart(2, '0'))}</span><h3>{t(item.title)}</h3><p className="mt-3 text-secondary">{t(item.description)}</p></Reveal></li>))}</ol></Container></section>;
}
export function HomeDifferentiators() {
    const { t } = useLanguage();
    const content = homeContent.differentiators;
    if (!isPublished(content))
        return null;
    return <section className="section-space" aria-label={t("Why choose Apex Bhagya")}><Container><div className="home-difference-layout"><Reveal><SectionHeading eyebrow={content.eyebrow} title={t(content.title)}/>{t(isApprovedImage(content.image) && <HomePhoto image={content.image} className="difference-image mt-8"/>)}</Reveal><div className="space-y-6 lg:pt-20">{t(content.items.map(item => <Reveal key={item.title}><FeatureCard title={t(item.title)} icon={<Flower2 />}>{t(item.description)}</FeatureCard></Reveal>))}</div></div></Container></section>;
}
export function HomeGallery() {
    const { t } = useLanguage();
    const content = homeContent.gallery;
    const images = uniqueApprovedImages(content.items);
    if (!content.enabled || !content.approved || images.length === 0)
        return null;
    return <section className="section-space bg-beige/30" aria-label={t("Maharashtrian wedding gallery")}><Container><SectionHeading eyebrow={content.eyebrow} title={t(content.title)}><p>{t(content.description)}</p></SectionHeading><div className="mt-10"><WeddingGallery images={images}/><p className="mt-4 text-xs text-secondary">{t("An AI-generated editorial collection inspired by Maharashtrian wedding traditions. These illustrative scenes do not depict Apex Bhagya customers or actual client weddings.")}</p></div></Container></section>;
}
export function HomeStories() {
    const { t } = useLanguage();
    const stories = homeContent.stories;
    const testimonials = homeContent.testimonials;
    const storiesToPublish = approvedStories(stories.items);
    const testimonialsToPublish = approvedTestimonials(testimonials.items);
    return <>{""}{t(isPublished(stories) && storiesToPublish.length > 0 && <section className="section-space" aria-label={t("Success stories")}><Container><SectionHeading eyebrow={stories.eyebrow} title={t(stories.title)}/><div className="story-grid mt-10">{t(storiesToPublish.map(item => <Reveal key={item.title}><SuccessStoryCard title={t(item.title)} names={item.names} weddingDate={item.weddingDate} story={item.story} image={assetUrl(item.image.src)} imageAlt={item.image.alt}/></Reveal>))}</div></Container></section>)}{""}{t(isPublished(testimonials) && testimonialsToPublish.length > 0 && <section className="section-space" aria-label={t("Client testimonials")}><Container><SectionHeading eyebrow={testimonials.eyebrow} title={t(testimonials.title)}/><div className="testimonials-grid mt-10">{t(testimonialsToPublish.map(item => <Reveal key={item.attribution}><TestimonialCard quote={item.quote} attribution={item.attribution}/></Reveal>))}</div></Container></section>)}{""}</>;
}
export function HomeFaq() {
    const { t } = useLanguage();
    const content = homeContent.faq;
    const faqs = publishedFaqs();
    if (faqs.length === 0)
        return null;
    return <section className="section-space" aria-label={t("Frequently asked questions")}><Container><div className="home-faq-layout"><SectionHeading eyebrow={content.eyebrow} title={t(content.title)}/><Reveal><Accordion items={faqs}/></Reveal></div></Container></section>;
}

