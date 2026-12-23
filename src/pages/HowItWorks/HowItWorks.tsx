import { useLanguage } from '../../i18n/useLanguage'
import { pageContent } from '../../data/pages';
import { homeContent, isPublished } from '../../data/home';
import { usePageMeta } from '../../hooks/usePageMeta';
import { InnerPageHero } from '../../components/sections/InnerPageHero';
import { EditorialContentSection } from '../../components/sections/EditorialContentSection';
import { ProcessTimeline } from '../../components/sections/ProcessTimeline';
import { PageFaq } from '../../components/sections/PageFaq';
import { PageCTA } from '../../components/sections/PageCTA';
export default function HowItWorks() {
    const { t } = useLanguage();
    const content = pageContent.howItWorks;
    usePageMeta(content.meta);
    return <><InnerPageHero {...content.hero}/><EditorialContentSection id="process-introduction" {...content.introduction}/>{""}{t(isPublished(homeContent.process) && <ProcessTimeline {...homeContent.process}/>)}{""}<EditorialContentSection id="before-your-enquiry" title={t(content.preparation.title)} paragraphs={[content.preparation.description]} tone="beige"><dl className="preparation-list mt-8">{t(content.preparation.items.map((item, index) => <div key={item.title}><span aria-hidden="true">{t(String(index + 1).padStart(2, '0'))}</span><div><dt>{t(item.title)}</dt><dd>{t(item.description)}</dd></div></div>))}</dl></EditorialContentSection>{""}{t(content.requirements.enabled && content.requirements.approved && content.requirements.items.length > 0 && <EditorialContentSection id="information-requirements" title={t(content.requirements.title)}><ul className="service-benefits">{t(content.requirements.items.map(item => <li key={item}>{t(item)}</li>))}</ul></EditorialContentSection>)}{""}<PageFaq ids={content.faqIds}/><PageCTA {...content.cta}/></>;
}

