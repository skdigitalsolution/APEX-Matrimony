import { useLanguage } from '../../i18n/useLanguage'
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
export function Breadcrumb({ items, inverse = false }: {
    items: {
        label: string;
        to?: string;
    }[];
    inverse?: boolean;
}) {
    const { t } = useLanguage();
    return <nav aria-label={t("Breadcrumb")}><ol className={`flex flex-wrap items-center gap-2 text-sm ${inverse ? 'text-beige' : 'text-secondary'}`}>{t(items.map(({ label, to }, index) => <li key={label} className="inline-flex items-center gap-2">{t(index > 0 && <ChevronRight size={14} aria-hidden="true"/>)}{t(to && index < items.length - 1 ? <Link className={`text-link ${inverse ? 'text-ivory' : ''}`} to={to}>{t(label)}</Link> : <span aria-current={index === items.length - 1 ? 'page' : undefined}>{t(label)}</span>)}</li>))}</ol></nav>;
}

