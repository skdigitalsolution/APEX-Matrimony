import { useLanguage } from '../../i18n/useLanguage'
import { useReducedMotionPreference } from '../../hooks/useReducedMotionPreference';
import { useRef, type CSSProperties, type RefObject } from 'react';
import { motion, useScroll, useTransform, type MotionValue } from 'framer-motion';
import type { HomeImage } from '../../data/home';
import { assetUrl } from '../../utils/assetUrl';
import { imageMask, motionTokens } from '../../config/motion';
import { useMediaQuery } from '../../hooks/useMediaQuery';
type PhotoProps = {
    image: HomeImage;
    mobileImage?: HomeImage;
    priority?: boolean;
    className?: string;
    parallax?: boolean;
    cinematic?: boolean;
};
function PhotoFrame({ image, mobileImage, priority = false, className = '', cinematic = false, frameRef, offsetY }: PhotoProps & {
    frameRef?: RefObject<HTMLPictureElement | null>;
    offsetY?: MotionValue<number>;
}) {
    const { t } = useLanguage();
    const reduced = useReducedMotionPreference() !== false;
    const srcSet = (asset: HomeImage) => asset.variants?.map(variant => `${assetUrl(variant.src)} ${variant.width}w`).join(', ');
    return <motion.picture ref={frameRef} className={`home-photo ${className}`} data-parallax={offsetY ? 'enabled' : undefined} data-cinematic={cinematic && !reduced ? 'true' : undefined} style={offsetY ? { y: offsetY } : undefined} variants={reduced || priority ? undefined : imageMask} initial={reduced || priority ? false : 'hidden'} whileInView="visible" viewport={motionTokens.viewport}>{""}{t(mobileImage && <source media="(max-width: 1023px)" srcSet={srcSet(mobileImage) ?? assetUrl(mobileImage.src)} sizes={mobileImage.sizes ?? '100vw'} width={mobileImage.width} height={mobileImage.height}/>)}{""}<motion.img src={assetUrl(image.src)} srcSet={srcSet(image)} sizes={image.sizes ?? '(min-width: 1024px) 50vw, 100vw'} alt={t(image.alt)} width={image.width} height={image.height} loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : 'auto'} decoding="async" initial={!reduced && cinematic ? { opacity: 0.8, scale: motionTokens.hover.imageScale } : false} animate={cinematic ? { opacity: 1, scale: 1 } : undefined} transition={{ duration: reduced ? 0 : motionTokens.duration.cinematic, ease: motionTokens.ease }} style={{ objectPosition: image.position ?? 'center', '--mobile-image-position': mobileImage?.position ?? image.position ?? 'center' } as CSSProperties}/>{""}</motion.picture>;
}
function ParallaxPhoto(props: PhotoProps) {
    
    const ref = useRef<HTMLPictureElement>(null);
    const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
    const y = useTransform(scrollYProgress, [0, 1], [-motionTokens.parallax, motionTokens.parallax]);
    return <PhotoFrame {...props} frameRef={ref} offsetY={y}/>;
}
export function HomePhoto(props: PhotoProps) {
    
    const reduced = useReducedMotionPreference() !== false;
    const desktop = useMediaQuery('(min-width: 1024px) and (hover: hover)');
    return props.parallax && desktop && !reduced ? <ParallaxPhoto {...props}/> : <PhotoFrame {...props}/>;
}

