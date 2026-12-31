import { useLanguage } from '../../i18n/useLanguage'
import type { ReactNode } from 'react';
import { Ornament } from './Ornament';
import { HeadingReveal } from '../common/HeadingReveal';
export function SectionHeading({ eyebrow, title, children, align = 'left' }: {
    eyebrow?: string;
    title: string;
    children?: ReactNode;
    align?: 'left' | 'center';
}) {
    const { t } = useLanguage();
    return <div className={`section-heading ${align === 'center' ? 'text-center mx-auto' : ''}`}>{""}{t(eyebrow && <p className="eyebrow">{t(eyebrow)}</p>)}{""}<HeadingReveal>{t(title)}</HeadingReveal><Ornament centered={align === 'center'}/>{""}{t(children && <div className="mt-5 text-secondary">{t(children)}</div>)}{""}</div>;
}

