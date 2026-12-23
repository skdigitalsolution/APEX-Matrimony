import { useLanguage } from '../../i18n/useLanguage'
import type { ReactNode } from 'react';
import { Container } from '../ui/Container';
import { Ornament } from '../ui/Ornament';
import { HomePhoto } from '../common/HomePhoto';
import { Reveal } from '../common/Reveal';
import { isApprovedImage, type HomeImage } from '../../data/home';
export function ImageTextSection({ id, title, eyebrow, image, reverse = false, children }: {
    id: string;
    title: string;
    eyebrow?: string;
    image?: HomeImage | null;
    reverse?: boolean;
    children: ReactNode;
}) {
    const { t } = useLanguage();
    const hasImage = isApprovedImage(image);
    return <section id={id} className="section-space" aria-labelledby={`${id}-title`}><Container><div className={`image-text-layout ${reverse ? 'image-text-reverse' : ''} ${hasImage ? '' : 'image-text-editorial'}`}>{""}{t(hasImage && <Reveal className="inner-image" direction={reverse ? 'left' : 'right'}><HomePhoto image={image} parallax/>{t(image.credit && <p className="mt-3 text-xs text-secondary">{t(image.credit)}</p>)}</Reveal>)}{""}<Reveal className="image-text-copy" direction={hasImage ? (reverse ? 'right' : 'left') : 'up'}>{t(eyebrow && <p className="eyebrow">{t(eyebrow)}</p>)}<h2 id={`${id}-title`}>{t(title)}</h2><Ornament /><div className="mt-6 text-secondary">{t(children)}</div></Reveal>{""}</div></Container></section>;
}

