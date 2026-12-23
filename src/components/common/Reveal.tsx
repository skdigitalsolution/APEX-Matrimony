import { useLanguage } from '../../i18n/useLanguage'
import { useReducedMotionPreference } from '../../hooks/useReducedMotionPreference';
import { motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { fadeIn, fadeUp, fadeLeft, fadeRight, imageMask, motionTokens } from '../../config/motion';
const presets = { up: fadeUp, left: fadeLeft, right: fadeRight, fade: fadeIn, image: imageMask };
export function Reveal({ children, className, direction = 'up', group = false }: {
    children: ReactNode;
    className?: string;
    direction?: keyof typeof presets;
    group?: boolean;
}) {
    const { t } = useLanguage();
    const reduced = useReducedMotionPreference() !== false;
    return <motion.div className={className} data-reveal={direction} variants={reduced ? undefined : presets[direction]} {...(group && !reduced ? {} : { initial: reduced ? false : 'hidden', whileInView: 'visible', viewport: motionTokens.viewport })}>{t(children)}</motion.div>;
}

