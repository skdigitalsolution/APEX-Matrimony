import { Link, useLocation } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { useLanguage } from '../../i18n/useLanguage';

export function MobileStickyEnquiryButton() {
    const { pathname } = useLocation();
    const { t } = useLanguage();
    if (/^\/(?:enquiry|thank-you)(?:\/|$)/.test(pathname)) return null;
    return <><div className="sticky-enquiry-reserve" aria-hidden="true" /><Link className="mobile-sticky-enquiry" to="/enquiry">
        <svg className="enquiry-rings" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><ellipse cx="9" cy="13" rx="6" ry="7" transform="rotate(-28 9 13)" /><ellipse cx="15" cy="13" rx="6" ry="7" transform="rotate(28 15 13)" /></svg>
        <span>{t('Enquire Now')}</span><span className="enquiry-medallion"><ArrowUpRight size={23} aria-hidden="true" /></span>
    </Link></>;
}
