import { useLanguage } from '../../i18n/useLanguage'
import { clientConfig } from '../../config/client';
export function Brand() {
    const { t } = useLanguage();
    return clientConfig.logo ? <img src={clientConfig.logo.src} alt={t(clientConfig.logo.alt)} className="h-12 max-w-44 object-contain"/> : <span className="brand" aria-label={t(clientConfig.businessName)}><span className="brand-name">{t("APEX")}</span><span className="brand-subtitle">{t("Matrimony")}</span></span>;
}

