import { useLanguage } from '../../i18n/useLanguage'
import { Link } from 'react-router-dom';
import { ExternalLink } from 'lucide-react';
import { clientConfig } from '../../config/client';
import { Container } from '../ui/Container';
import { Brand } from '../common/Brand';
import { ContactInfo } from '../ui/ContactInfo';
import { Ornament } from '../ui/Ornament';
export function Footer() {
    const { t } = useLanguage();
    const hasContact = clientConfig.phone || clientConfig.email || clientConfig.officeAddress;
    return <footer className="site-footer"><Container>{""}<div className="grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8 lg:py-20">{""}<div className="lg:col-span-4"><Link to="/" className="inline-flex"><Brand variant="light" className="h-14 w-auto max-w-52 object-contain sm:h-16 sm:max-w-60"/></Link><Ornament /><p className="mt-5 max-w-64 text-sm text-beige">{t("Rooted in tradition.")}<br />{t("Thoughtfully looking ahead.")}</p></div>{""}<div className="lg:col-span-3"><h2 className="footer-label">{t("Quick links")}</h2><nav aria-label={t("Footer navigation")} className="footer-links">{t(clientConfig.navigation.map(({ label, to }) => <Link key={to} to={to}>{t(label)}</Link>))}</nav></div>{""}<div className="lg:col-span-2"><h2 className="footer-label">{t("Services")}</h2><nav aria-label={t("Services navigation")} className="footer-links"><Link to="/services">{t("Matrimony Services")}</Link><Link to="/how-it-works">{t("How It Works")}</Link><Link to="/enquiry">{t("Enquire Now")}</Link></nav></div>{""}{t((hasContact || clientConfig.socialLinks.length > 0) && <div className="lg:col-span-3"><h2 className="footer-label">{t("Get in touch")}</h2><ContactInfo source="footer" />{t(clientConfig.socialLinks.length > 0 && <nav aria-label={t("Social media")} className="mt-5 flex flex-wrap gap-3">{t(clientConfig.socialLinks.map(({ label, url }) => { const Icon = ExternalLink; return <a key={label} href={url} target="_blank" rel="noopener noreferrer" aria-label={t(`${label} (opens in a new tab)`)} className="flex min-h-12 min-w-12 items-center justify-center rounded-sm border border-ivory/30"><Icon size={18} aria-hidden="true"/></a>; }))}</nav>)}</div>)}{""}</div>{""}<div className="border-t border-ivory/20 py-6 text-xs text-beige"><p>{t("\u00A9 ")}{t(new Date().getFullYear())}{t(" ")}{t(clientConfig.businessName)}{t(". All rights reserved.")}</p><p className="mt-2 max-w-3xl">{t("Wedding imagery is AI-generated inspiration. It does not depict Apex Matrimony customers, client weddings or business premises.")}</p></div>{""}</Container></footer>;
}

