import { useLanguage } from '../../i18n/useLanguage'
import { useReducedMotionPreference } from '../../hooks/useReducedMotionPreference';
import { motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { headingReveal, motionTokens } from '../../config/motion';
export function HeadingReveal({ children, as = 'h2', id, className }: {
    children: ReactNode;
    as?: 'h1' | 'h2' | 'h3';
    id?: string;
    className?: string;
}) {
    const { t } = useLanguage();
    const reduced = useReducedMotionPreference() !== false;
    const Heading = as === 'h1' ? motion.h1 : as === 'h3' ? motion.h3 : motion.h2;
    return <Heading id={id} className={className} variants={reduced ? undefined : headingReveal} initial={reduced ? false : 'hidden'} whileInView="visible" viewport={motionTokens.viewport}>{t(children)}</Heading>;
}

