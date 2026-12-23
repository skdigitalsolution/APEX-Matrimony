import { useLanguage } from '../../i18n/useLanguage'
import { Container } from '../ui/Container';
import { SectionHeading } from '../ui/SectionHeading';
import { Reveal } from '../common/Reveal';
import type { ProcessStep } from '../../data/home';
export function ProcessTimeline({ title, eyebrow, items }: {
    title: string;
    eyebrow: string;
    items: ProcessStep[];
}) {
    const { t } = useLanguage();
    if (items.length === 0)
        return null;
    return <section className="section-space" aria-label={t("Consultation process")}><Container><SectionHeading title={t(title)} eyebrow={eyebrow}/><ol className="process-timeline mt-12">{t(items.map((item, index) => <li key={item.title}><Reveal direction={index % 2 === 0 ? 'right' : 'left'}><span className="timeline-index">{t(String(index + 1).padStart(2, '0'))}</span><h3>{t(item.title)}</h3><p className="mt-4 text-secondary">{t(item.description)}</p></Reveal></li>))}</ol></Container></section>;
}

