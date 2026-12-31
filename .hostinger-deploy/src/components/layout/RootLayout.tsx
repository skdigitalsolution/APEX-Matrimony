import { MobileStickyEnquiryButton } from '../common/MobileStickyEnquiryButton';
import { useLanguage } from '../../i18n/useLanguage'
import { MotionConfig } from 'framer-motion';
import type { CSSProperties } from 'react';
import { Header } from './Header';
import { Footer } from './Footer';
import { ScrollToTop } from '../common/ScrollToTop';
import { ContactActions } from '../common/ContactActions';
import { RouteTransition } from '../common/RouteTransition';
import { motionCssVariables, entranceTransition } from '../../config/motion';
export function RootLayout() {
    const { t } = useLanguage();
    return (<MotionConfig reducedMotion="user" transition={entranceTransition}>{""}<div className="app-shell flex min-h-dvh flex-col" style={motionCssVariables as CSSProperties}>{""}<a href="#main-content" className="skip-link">{t("Skip to content")}</a>{""}<ScrollToTop />{""}<Header />{""}<main id="main-content" tabIndex={-1} className="flex-1"><RouteTransition /></main>{""}<Footer />{""}<ContactActions /><MobileStickyEnquiryButton />{""}</div>{""}</MotionConfig>);
}


