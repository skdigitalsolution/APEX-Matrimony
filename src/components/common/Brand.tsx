import { useLanguage } from '../../i18n/useLanguage'
import { clientConfig } from '../../config/client';
import { assetUrl } from '../../utils/assetUrl';

/** Renders the configured brand logo lockup (with a light-on-dark variant for dark surfaces) or the fallback wordmark. */
export function Brand({ variant = 'default', className }: { variant?: 'default' | 'light'; className?: string }) {
    const { t } = useLanguage();
    const logo = clientConfig.logo;
    if (logo) {
        const src = variant === 'light' && logo.lightSrc ? logo.lightSrc : logo.src;
        return (
            <img
                src={assetUrl(src)}
                alt={t(logo.alt)}
                width={logo.width}
                height={logo.height}
                loading={variant === 'default' ? 'eager' : 'lazy'}
                fetchPriority={variant === 'default' ? 'high' : 'auto'}
                decoding="async"
                className={className ?? 'h-9 w-auto max-w-40 object-contain sm:h-11 lg:h-12 lg:max-w-48'}
            />
        );
    }
    return <span className="brand" aria-label={t(clientConfig.businessName)}><span className="brand-name">{t("APEX")}</span><span className="brand-subtitle">{t("Matrimony")}</span></span>;
}
