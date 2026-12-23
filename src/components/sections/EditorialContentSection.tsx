import { useLanguage } from '../../i18n/useLanguage'
import type { ReactNode } from 'react';
import { Container } from '../ui/Container';
import { Reveal } from '../common/Reveal';
export function EditorialContentSection({ id, title, eyebrow, paragraphs, children, tone = 'ivory' }: {
    id: string;
    title: string;
    eyebrow?: string;
    paragraphs?: string[];
    children?: ReactNode;
    tone?: 'ivory' | 'beige';
}) {
    const { t } = useLanguage();
    return <section id={id} aria-labelledby={`${id}-title`} className={`section-space editorial-section ${tone === 'beige' ? 'bg-beige/40' : ''}`}><Container><div className="editorial-section-grid"><Reveal direction="right">{t(eyebrow && <p className="eyebrow">{t(eyebrow)}</p>)}<h2 id={`${id}-title`}>{t(title)}</h2></Reveal><Reveal direction="left" className="editorial-section-body">{t(paragraphs?.map(paragraph => <p key={paragraph}>{t(paragraph)}</p>))}{t(children)}</Reveal></div></Container></section>;
}

