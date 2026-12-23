import { useLanguage } from '../../i18n/useLanguage'
import { clientConfig } from '../../config/client';
import { pageContent } from '../../data/pages';
import { ContactInfo } from '../ui/ContactInfo';
import { Phone, MessageCircle, MapPin } from 'lucide-react';
import { contextWhatsappUrl, phoneUrl, directionsUrl } from '../../utils/enquiry';
import { trackContact } from '../../utils/analytics';
export function ContactInformation() {
    const { t } = useLanguage();
    const whatsapp = contextWhatsappUrl(clientConfig.whatsapp, 'general', undefined, t);
    const phone = phoneUrl(clientConfig.phone);
    const directions = directionsUrl(clientConfig.googleMapsUrl);
    const hasDetails = phone || clientConfig.email || clientConfig.officeAddress || clientConfig.openingHours.length > 0 || whatsapp || directions;
    return <div className="contact-information">{""}<ContactInfo />{""}{t(!hasDetails && <p className="text-secondary">{t(pageContent.contact.noContact)}</p>)}{""}{t((phone || whatsapp || directions) && <div className="mt-6 flex flex-wrap gap-3">{""}{t(phone && <a className="button button-outline" href={phone} onClick={() => trackContact('phone_click', 'contact')}><Phone size={16} aria-hidden="true"/>{t("Call Us")}</a>)}{""}{t(whatsapp && <a className="button button-primary" href={whatsapp} onClick={() => trackContact('whatsapp_click', 'contact')} target="_blank" rel="noopener noreferrer"><MessageCircle size={16} aria-hidden="true"/>{t("WhatsApp")}<span className="sr-only">{t(" (opens in a new tab)")}</span></a>)}{""}{t(directions && <a className="button button-outline" href={directions} onClick={() => trackContact('directions_click', 'contact')} target="_blank" rel="noopener noreferrer"><MapPin size={16} aria-hidden="true"/>{t("Get Directions")}<span className="sr-only">{t(" (opens in a new tab)")}</span></a>)}{""}</div>)}{""}{t(clientConfig.openingHours.length > 0 && <div className="mt-8 border-t pt-6"><h3 className="text-2xl">{t(pageContent.contact.hoursTitle)}</h3><dl className="mt-4 space-y-3">{t(clientConfig.openingHours.map(item => <div key={item.days} className="flex justify-between gap-6 text-sm"><dt>{t(item.days)}</dt><dd className="text-secondary">{t(item.hours)}</dd></div>))}</dl></div>)}{""}</div>;
}

