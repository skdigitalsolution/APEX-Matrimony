import { useLanguage } from '../../i18n/useLanguage'
import { Mail, MapPin, Phone } from 'lucide-react';
import { clientConfig } from '../../config/client';
import { phoneUrl, emailUrl } from '../../utils/enquiry';
import { trackContact } from '../../utils/analytics';
import type { ContactSource } from '../../config/analytics';
export function ContactInfo({ source = 'contact' }: {
    source?: ContactSource;
}) {
    const { t } = useLanguage();
    const phone = phoneUrl(clientConfig.phone), email = emailUrl(clientConfig.email);
    if (!phone && !email && !clientConfig.officeAddress)
        return null;
    return <address className="contact-info not-italic">{""}{t(phone && <a href={phone} onClick={() => trackContact('phone_click', source)}><Phone size={18} aria-hidden="true"/>{t(clientConfig.phone)}</a>)}{""}{t(email && <a href={email} onClick={() => trackContact('email_click', source)}><Mail size={18} aria-hidden="true"/>{t(clientConfig.email)}</a>)}{""}{t(clientConfig.officeAddress && <p><MapPin size={18} aria-hidden="true"/>{t(clientConfig.officeAddress)}</p>)}{""}</address>;
}

