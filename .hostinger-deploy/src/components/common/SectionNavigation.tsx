import { useLanguage } from '../../i18n/useLanguage'
export function SectionNavigation({ items, label = 'On this page' }: {
    items: {
        id: string;
        title: string;
    }[];
    label?: string;
}) {
    const { t } = useLanguage();
    if (items.length === 0)
        return null;
    return <nav className="section-navigation" aria-label={t(label)}><p className="eyebrow">{t(label)}</p><ul>{t(items.map(item => <li key={item.id}><a href={`#${item.id}`}>{t(item.title)}</a></li>))}</ul></nav>;
}

