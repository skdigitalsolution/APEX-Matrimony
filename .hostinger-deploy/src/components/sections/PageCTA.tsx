import { useLanguage } from '../../i18n/useLanguage'
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { Container } from '../ui/Container';
import { Ornament } from '../ui/Ornament';
import { Reveal } from '../common/Reveal';
export function PageCTA({ title, description, label, to }: {
    title: string;
    description: string;
    label: string;
    to: string;
}) {
    const { t } = useLanguage();
    return <section className="inner-page-cta" aria-label={t("Enquiries")}><Container><Reveal className="page-cta-layout"><div><Ornament /><h2>{t(title)}</h2><p className="mt-4 text-beige">{t(description)}</p></div><Link to={to} className="button hero-primary shrink-0">{t(label)}<ArrowUpRight size={16} aria-hidden="true"/></Link></Reveal></Container></section>;
}

