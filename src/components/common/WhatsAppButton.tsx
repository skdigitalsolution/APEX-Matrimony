import { useLanguage } from '../../i18n/useLanguage'
import { MessageCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { clientConfig } from '../../config/client';
import { contextWhatsappUrl, type EnquiryContext } from '../../utils/enquiry';
import { trackContact } from '../../utils/analytics';
import { useReducedMotionPreference } from '../../hooks/useReducedMotionPreference';
import { motionTokens } from '../../config/motion';
export function WhatsAppButton({ context = 'general' }: {
    context?: EnquiryContext;
}) {
    const { t } = useLanguage();
    const reduced = useReducedMotionPreference();
    const destination = contextWhatsappUrl(clientConfig.whatsapp, context, undefined, t);
    if (!destination)
        return null;
    return <motion.a href={destination} target="_blank" rel="noopener noreferrer" onClick={() => trackContact('whatsapp_click', 'floating')} initial={reduced ? false : { opacity: 0.86, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduced ? 0 : motionTokens.duration.control, ease: motionTokens.ease }} aria-label={t("Contact Apex Matrimony on WhatsApp (opens in a new tab)")} className="button button-primary floating-whatsapp">{""}<MessageCircle aria-hidden="true"/><span>{t("WhatsApp")}</span>{""}</motion.a>;
}

