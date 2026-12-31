import { useLanguage } from '../../i18n/useLanguage'
import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { MessageCircle, Phone, ArrowUpRight } from 'lucide-react';
import { clientConfig } from '../../config/client';
import { contextWhatsappUrl, phoneUrl, type EnquiryContext } from '../../utils/enquiry';
import { trackContact } from '../../utils/analytics';
import { WhatsAppButton } from './WhatsAppButton';
export function ContactActions() {
    const { t } = useLanguage();
    const { pathname } = useLocation();
    const [blocked, setBlocked] = useState(true);
    const phone = phoneUrl(clientConfig.phone);
    const context: EnquiryContext = pathname === '/' ? 'homepage' : pathname === '/how-it-works' ? 'consultation' : pathname === '/services' ? 'service' : 'general';
    const whatsapp = contextWhatsappUrl(clientConfig.whatsapp, context, undefined, t);
    const configured = Boolean(phone || whatsapp);
    useEffect(() => {
        if (!configured)
            return;
        const visible = new Set<Element>();
        const nearControls = new Set<Element>();
        let sectionsReady = false, controlsReady = false;
        const update = () => setBlocked(!sectionsReady || !controlsReady || visible.size > 0 || nearControls.size > 0 || Boolean(document.querySelector('.site-header [aria-expanded="true"], .gallery-dialog[open]')));
        const observer = new IntersectionObserver(entries => {
            entries.forEach(entry => { if (entry.isIntersecting)
                visible.add(entry.target);
            else
                visible.delete(entry.target); });
            sectionsReady = true;
            update();
        }, { rootMargin: '0px 0px 96px 0px' });
        document.querySelectorAll('.site-footer, .enquiry-form, .biodata-form').forEach(target => observer.observe(target));
        // Hide supplemental actions when an existing control enters their bottom strip.
        let controls: IntersectionObserver;
        const observeControls = () => {
            controls?.disconnect();
            nearControls.clear();
            controlsReady = false;
            controls = new IntersectionObserver(entries => {
                entries.forEach(entry => { if (entry.isIntersecting)
                    nearControls.add(entry.target);
                else
                    nearControls.delete(entry.target); });
                controlsReady = true;
                update();
            }, { rootMargin: `-${Math.max(0, window.innerHeight - 100)}px 0px 0px 0px` });
            document.querySelectorAll('main a, main button, main input, main select, main textarea').forEach(target => controls.observe(target));
        };
        observeControls();
        window.addEventListener('resize', observeControls);
        const mutation = new MutationObserver(update);
        const header = document.querySelector('.site-header');
        if (header)
            mutation.observe(header, { attributes: true, subtree: true, attributeFilter: ['aria-expanded'] });
        document.querySelectorAll('.gallery-dialog').forEach(dialog => mutation.observe(dialog, { attributes: true, attributeFilter: ['open'] }));
        update();
        return () => { observer.disconnect(); controls.disconnect(); mutation.disconnect(); window.removeEventListener('resize', observeControls); };
    }, [pathname, configured]);
    if (!configured)
        return null;
    return <>{""}<div className="mobile-contact-reserve" aria-hidden="true"/>{""}{t(!blocked && <>{""}<WhatsAppButton context={context}/>{""}<nav className="mobile-contact-bar" aria-label={t("Quick contact")}>{""}{t(phone && <a href={phone} onClick={() => trackContact('phone_click', 'mobile_bar')}><Phone size={18} aria-hidden="true"/><span>{t("Call")}</span></a>)}{""}{t(whatsapp && <a href={whatsapp} onClick={() => trackContact('whatsapp_click', 'mobile_bar')} target="_blank" rel="noopener noreferrer"><MessageCircle size={18} aria-hidden="true"/><span>{t("WhatsApp")}<span className="sr-only">{t(" (opens in a new tab)")}</span></span></a>)}{""}<Link to="/enquiry"><ArrowUpRight size={18} aria-hidden="true"/><span>{t("Enquire")}</span></Link>{""}</nav>{""}</>)}{""}</>;
}

