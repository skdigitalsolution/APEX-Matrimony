import { useLanguage } from '../../i18n/useLanguage'
import { Container } from '../ui/Container';
import { Ornament } from '../ui/Ornament';
import { PageBreadcrumb } from '../common/PageBreadcrumb';
import { HomePhoto } from '../common/HomePhoto';
import { isApprovedImage, type HomeImage } from '../../data/home';
import { HeadingReveal } from '../common/HeadingReveal';
import { BrandSignature } from '../ui/BrandSignature';
export function InnerPageHero({ title, eyebrow, description, image, variant = 'light', signature = false }: {
    title: string;
    eyebrow: string;
    description: string;
    image?: HomeImage;
    variant?: 'light' | 'dark';
    signature?: boolean;
}) {
    const { t } = useLanguage();
    const hasImage = isApprovedImage(image);
    return <section className={`inner-hero inner-hero-${hasImage ? 'dark' : variant} ${hasImage ? 'inner-hero-photographic' : ''}`} aria-labelledby="page-title">{t(hasImage && <HomePhoto image={image} priority className="inner-hero-photo"/>)}<Container className="relative z-10">{""}<PageBreadcrumb title={t(title)} inverse={hasImage || variant === 'dark'}/>{""}<div className="inner-hero-content"><div>{signature ? <BrandSignature localized /> : <p className="eyebrow">{t(eyebrow)}</p>}<HeadingReveal as="h1" id="page-title">{t(title)}</HeadingReveal></div><div className="inner-hero-aside"><Ornament /><p>{t(description)}</p></div></div>{""}</Container></section>;
}

