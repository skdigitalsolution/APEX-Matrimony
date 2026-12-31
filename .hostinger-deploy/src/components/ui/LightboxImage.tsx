import { useLanguage } from '../../i18n/useLanguage'
import { useReducedMotionPreference } from '../../hooks/useReducedMotionPreference';
import { useState } from 'react';
import { motion } from 'framer-motion';
import type { HomeImage } from '../../data/home';
import { motionTokens } from '../../config/motion';
import { assetUrl } from '../../utils/assetUrl';
export function LightboxImage({ image, onLoaded, onRevealed }: {
    image: HomeImage;
    onLoaded: (src: string) => void;
    onRevealed: () => void;
}) {
    const { t } = useLanguage();
    const [ready, setReady] = useState(false);
    const reduced = useReducedMotionPreference() !== false;
    const src = image.fullSrc ?? image.src;
    return <motion.img src={assetUrl(src)} alt={t(image.alt)} width={image.width} height={image.height} decoding="async" initial={false} animate={{ opacity: ready || reduced ? 1 : 0.08 }} transition={{ duration: reduced ? 0 : motionTokens.duration.control }} onLoad={() => { onLoaded(src); setReady(true); }} onAnimationComplete={() => { if (ready)
        onRevealed(); }}/>;
}

