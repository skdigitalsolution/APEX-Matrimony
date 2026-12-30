import { LanguageSwitcher } from '../common/LanguageSwitcher'
import { useLanguage } from '../../i18n/useLanguage'
import { useReducedMotionPreference } from '../../hooks/useReducedMotionPreference';
import { useEffect, useRef, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { clientConfig } from '../../config/client';
import { Container } from '../ui/Container';
import { ButtonLink, IconButton } from '../ui/Buttons';
import { Brand } from '../common/Brand';
import { MobileNavigation } from './MobileNavigation';
import { MenuToggleIcon } from '../ui/MenuToggleIcon';
import { motionTokens } from '../../config/motion';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { lockPageScroll } from '../../utils/scrollPosition';
export function Header() {
    const { t, language } = useLanguage();
    const [menuOpen, setMenuOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const headerRef = useRef<HTMLElement>(null);
    const markerRef = useRef<HTMLSpanElement>(null);
    const reduced = useReducedMotionPreference() !== false;
    const desktop = useMediaQuery('(min-width: 1024px)');
    useEffect(() => {
        const observer = new IntersectionObserver(([entry]) => setScrolled(!entry.isIntersecting));
        if (markerRef.current)
            observer.observe(markerRef.current);
        return () => observer.disconnect();
    }, []);
    useEffect(() => {
        if (!menuOpen)
            return;
        const unlock = lockPageScroll();
        const close = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setMenuOpen(false);
                headerRef.current?.querySelector<HTMLButtonElement>('[aria-controls="mobile-navigation"]')?.focus();
            }
            if (event.key === 'Tab') {
                const elements = Array.from(headerRef.current?.querySelectorAll<HTMLElement>('a[href], button:not([disabled])') ?? []).filter(element => element.getClientRects().length > 0);
                const first = elements[0];
                const last = elements.at(-1);
                if (event.shiftKey && document.activeElement === first) {
                    event.preventDefault();
                    last?.focus();
                }
                else if (!event.shiftKey && document.activeElement === last) {
                    event.preventDefault();
                    first?.focus();
                }
            }
        };
        const media = window.matchMedia('(min-width: 1024px)');
        const resize = () => { if (media.matches)
            setMenuOpen(false); };
        const navigate = () => setMenuOpen(false);
        document.addEventListener('keydown', close);
        media.addEventListener('change', resize);
        window.addEventListener('popstate', navigate);
        return () => { unlock(); document.removeEventListener('keydown', close); media.removeEventListener('change', resize); window.removeEventListener('popstate', navigate); };
    }, [menuOpen]);
    return <><span className="header-scroll-marker" ref={markerRef} aria-hidden="true"/><header ref={headerRef} className="site-header" data-scrolled={scrolled}><Container>{""}<div className="header-row">{""}<Link to="/" className="text-primary shrink-0" onClick={() => setMenuOpen(false)}><Brand /></Link>{""}<LanguageSwitcher /><nav aria-label={t("Main navigation")} className="hidden lg:block"><ul className="flex items-center gap-5 xl:gap-8">{t(clientConfig.navigation.map(({ label, to }) => <li key={to}><NavLink className="nav-link" to={to} end={to === '/'}>{t(({ isActive }) => <>{t(label)}{t(isActive && <motion.span aria-hidden="true" className="nav-active-indicator" layoutId={!reduced && desktop ? 'main-navigation-active' : undefined} transition={{ duration: reduced ? 0 : motionTokens.duration.route, ease: motionTokens.ease }}/>)}</>)}</NavLink></li>))}</ul></nav>{""}<div className="hidden lg:block"><ButtonLink to="/enquiry">{language === "en" ? "Enquiry Now" : t("Enquire Now")}</ButtonLink></div>{""}<div className="lg:hidden"><IconButton label={t(menuOpen ? 'Close navigation' : 'Open navigation')} aria-expanded={menuOpen} aria-controls="mobile-navigation" onClick={() => setMenuOpen(!menuOpen)}><MenuToggleIcon open={menuOpen}/></IconButton></div>{""}</div>{""}<AnimatePresence>{t(menuOpen && <MobileNavigation onNavigate={() => setMenuOpen(false)}/>)}</AnimatePresence>{""}</Container></header></>;
}



