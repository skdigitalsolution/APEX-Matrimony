import { useLanguage } from '../../i18n/useLanguage'
import { useEffect } from 'react';
import { Container } from '../ui/Container';
import { clientConfig } from '../../config/client';
export function PagePlaceholder({ title }: {
    title: string;
}) {
    const { t } = useLanguage();
    useEffect(() => { document.title = `${title} | ${clientConfig.businessName}`; }, [title]);
    return <Container className="section-space"><p className="eyebrow">{t("Apex Matrimony")}</p><h1>{t(title)}</h1><p className="mt-6 max-w-xl text-secondary">{t("Page content will be added in a future phase.")}</p></Container>;
}

