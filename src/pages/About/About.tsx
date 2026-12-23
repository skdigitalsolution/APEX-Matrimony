import { useLanguage } from '../../i18n/useLanguage'
import { pageContent } from '../../data/pages';
import { usePageMeta } from '../../hooks/usePageMeta';
import { InnerPageHero } from '../../components/sections/InnerPageHero';
import { EditorialContentSection } from '../../components/sections/EditorialContentSection';
import { ImageTextSection } from '../../components/sections/ImageTextSection';
import { PageCTA } from '../../components/sections/PageCTA';
export default function About() {
    const { t } = useLanguage();
    const content = pageContent.about;
    usePageMeta(content.meta);
    return <><InnerPageHero {...content.hero}/><ImageTextSection id="brand-introduction" title={t(content.introduction.title)} eyebrow={content.introduction.eyebrow} image={content.image}>{""}<p className="editorial-lead">{t(content.introduction.lead)}</p>{t(content.introduction.paragraphs.map(paragraph => <p key={paragraph}>{t(paragraph)}</p>))}{""}</ImageTextSection><EditorialContentSection id="cultural-perspective" {...content.cultural} tone="beige"/>{""}{t([content.philosophy, content.approach].filter(block => block.enabled && block.approved && block.paragraphs.length > 0).map((block, index) => <EditorialContentSection key={block.title} id={`about-principle-${index}`} title={t(block.title)} paragraphs={block.paragraphs}/>))}{""}{t(content.values.enabled && content.values.approved && content.values.items.length > 0 && <EditorialContentSection id="brand-values" title={t(content.values.title)}><dl className="editorial-values">{t(content.values.items.map(item => <div key={item.title}><dt>{t(item.title)}</dt><dd>{t(item.description)}</dd></div>))}</dl></EditorialContentSection>)}{""}<PageCTA {...content.cta}/></>;
}

