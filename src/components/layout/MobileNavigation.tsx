import { useLanguage } from '../../i18n/useLanguage'
import { useReducedMotionPreference } from '../../hooks/useReducedMotionPreference';
import { NavLink } from 'react-router-dom';
import { motion, useIsPresent } from 'framer-motion';
import { clientConfig } from '../../config/client';
import { mobileMenu } from '../../config/motion';
import { ButtonLink } from '../ui/Buttons';
export function MobileNavigation({ onNavigate }: {
    onNavigate: () => void;
}) {
    const { t } = useLanguage();
    const reduced = useReducedMotionPreference() !== false;
    const present = useIsPresent();
    return <motion.nav id="mobile-navigation" aria-label={t("Mobile navigation")} className="mobile-panel lg:hidden" inert={!present} aria-hidden={!present ? true : undefined} variants={reduced ? undefined : mobileMenu} initial={reduced ? false : 'hidden'} animate="visible" exit="exit">{""}<ul className="py-3">{t(clientConfig.navigation.filter(({ to }) => to !== '/').map(({ label, to }) => <li key={to}><NavLink className="mobile-link" to={to} end={to === '/'} onClick={onNavigate}>{t(label)}</NavLink></li>))}</ul>{""}<ButtonLink to="/enquiry" onClick={onNavigate} className="my-5 w-full">{t("Enquire Now")}</ButtonLink>{""}</motion.nav>;
}

