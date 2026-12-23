import { useLanguage } from '../../i18n/useLanguage'
import { useReducedMotionPreference } from '../../hooks/useReducedMotionPreference';
import { motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { motionTokens, staggerReveal } from '../../config/motion';
export function StaggerReveal({ children, className }: {
    children: ReactNode;
    className?: string;
}) {
    const { t } = useLanguage();
    const reduced = useReducedMotionPreference() !== false;
    return <motion.div className={className} variants={reduced ? undefined : staggerReveal} initial={reduced ? false : 'hidden'} whileInView="visible" viewport={motionTokens.viewport}>{t(children)}</motion.div>;
}

