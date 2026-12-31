import { useLanguage } from '../../i18n/useLanguage'
import type { ReactNode } from 'react';
import { ArrowUpRight, Image } from 'lucide-react';
import { Link } from 'react-router-dom';
import { weddingDateLabel } from '../../utils/publication';
type CardProps = {
    title: string;
    children: ReactNode;
    icon?: ReactNode;
};
export function FeatureCard({ title, children, icon }: CardProps) {
    const { t } = useLanguage();
    return <article className="card"><div className="card-icon" aria-hidden="true">{t(icon)}</div><h3>{t(title)}</h3><div className="mt-3 text-secondary">{t(children)}</div></article>;
}
export function ServiceCard({ title, children, icon, to }: CardProps & {
    to?: string;
}) {
    const { t } = useLanguage();
    return <article className="card service-card"><div className="card-icon" aria-hidden="true">{t(icon)}</div><h3>{t(title)}</h3><div className="mt-3 text-secondary">{t(children)}</div>{t(to && <Link to={to} className="text-link mt-6 inline-flex items-center gap-2">{t("Explore ")}{t(title)}<ArrowUpRight size={16} aria-hidden="true"/></Link>)}</article>;
}
export function ImageCard({ src, alt, children, ratio = 'portrait' }: {
    src?: string;
    alt: string;
    children?: ReactNode;
    ratio?: 'portrait' | 'landscape' | 'square';
}) {
    const { t } = useLanguage();
    return <figure className="image-card"><div className={`image-frame image-${ratio}`}>{""}{t(src ? <img src={src} alt={t(alt)} loading="lazy" decoding="async"/> : <div className="image-pending"><Image size={28} aria-hidden="true"/><span>{t("Approved photography pending")}</span></div>)}{""}</div>{t(children && <figcaption className="p-5 text-sm text-secondary">{t(children)}</figcaption>)}</figure>;
}
export function TestimonialCard({ quote, attribution }: {
    quote?: string;
    attribution?: string;
}) {
    const { t } = useLanguage();
    return <figure className="card"><span className="quote-mark" aria-hidden="true">{t("\u201C")}</span>{t(quote && attribution ? <><blockquote>{t(quote)}</blockquote><figcaption className="mt-5 text-sm font-semibold">{t(attribution)}</figcaption></> : <p className="text-secondary">{t("Verified client testimonial pending. No review is published.")}</p>)}</figure>;
}
export function SuccessStoryCard({ title, names, story, image, imageAlt, weddingDate }: {
    title?: string;
    names?: string[];
    story?: string;
    image?: string;
    imageAlt?: string;
    weddingDate?: string;
}) {
    const { t } = useLanguage();
    const date = weddingDateLabel(weddingDate);
    return <article className="story-card"><ImageCard src={image} alt={t(imageAlt ?? '')} ratio="landscape"/><div className="p-6"><h3>{t(title ?? 'Approved story pending')}</h3>{t(names && names.length > 0 && <p className="mt-3 text-sm font-medium text-primary">{t(names.join(' & '))}</p>)}{t(date && <time dateTime={weddingDate} className="mt-2 block text-xs text-secondary">{t(date)}</time>)}<p className="mt-3 text-secondary">{t(story ?? 'A real couple’s story and permission to publish are required.')}</p></div></article>;
}
export function TrustIndicator({ icon, title, children }: CardProps) {
    const { t } = useLanguage();
    return <div className="flex items-start gap-4"><span className="card-icon shrink-0" aria-hidden="true">{t(icon)}</span><div><h3 className="trust-title">{t(title)}</h3><div className="mt-1 text-sm text-secondary">{t(children)}</div></div></div>;
}

