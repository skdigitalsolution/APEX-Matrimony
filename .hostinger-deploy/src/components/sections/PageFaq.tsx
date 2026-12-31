import { useLanguage } from '../../i18n/useLanguage'
import { faqContent, publishedFaqs } from '../../data/faqs';
import { EditorialContentSection } from './EditorialContentSection';
import { Accordion } from '../ui/Accordion';
export function PageFaq({ ids }: {
    ids?: string[];
}) {
    const { t } = useLanguage();
    const items = publishedFaqs(ids);
    if (items.length === 0)
        return null;
    return <EditorialContentSection id="questions" eyebrow={faqContent.eyebrow} title={t(faqContent.title)}><Accordion items={items}/></EditorialContentSection>;
}

