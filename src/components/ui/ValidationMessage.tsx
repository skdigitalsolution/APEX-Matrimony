import { useLanguage } from '../../i18n/useLanguage'
import { useReducedMotionPreference } from '../../hooks/useReducedMotionPreference';
import { motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { motionTokens } from '../../config/motion';
export function ValidationMessage({ id, children, className = '' }: {
    id?: string;
    children: ReactNode;
    className?: string;
}) {
    const { t } = useLanguage();
    const reduced = useReducedMotionPreference() !== false;
    return <motion.p id={id} className={`field-error ${className}`} role="alert" initial={reduced ? false : { opacity: 0.7, y: 2 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduced ? 0 : motionTokens.duration.fast }}>{t(children)}</motion.p>;
}

