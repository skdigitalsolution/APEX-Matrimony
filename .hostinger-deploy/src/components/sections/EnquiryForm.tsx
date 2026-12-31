import { useLanguage } from '../../i18n/useLanguage'
import { useId, useLayoutEffect, useRef, useState, type FormEvent } from 'react';
import { MessageCircle } from 'lucide-react';
import { enquiryFormContent as copy, pageContent } from '../../data/pages';
import { clientConfig } from '../../config/client';
import { FormInput, SelectInput, Textarea } from '../ui/Forms';
import { publishedServices } from '../../data/services';
import { trackContact } from '../../utils/analytics';
import { PrimaryButton } from '../ui/Buttons';
import { ValidationMessage } from '../ui/ValidationMessage';
import { emptyEnquiry, enquiryWhatsappUrl, validateEnquiry, validWhatsappNumber, type EnquiryContext, type EnquiryErrors, type EnquiryValues } from '../../utils/enquiry';
export function EnquiryForm({ initialMessage = '', initialServiceId = '', context = 'general' }: {
    initialMessage?: string;
    initialServiceId?: string;
    context?: EnquiryContext;
}) {
    const { t } = useLanguage();
    const id = useId();
    const formRef = useRef<HTMLFormElement>(null);
    const [values, setValues] = useState<EnquiryValues>({ ...emptyEnquiry, message: initialMessage, serviceId: initialServiceId });
    const [errors, setErrors] = useState<EnquiryErrors>({});
    const [submitted, setSubmitted] = useState(false);
    const [handoff, setHandoff] = useState(false);
    const handoffLock = useRef(false);
    const pendingFocus = useRef<keyof EnquiryValues | null>(null);
    const services = publishedServices();
    const available = validWhatsappNumber(clientConfig.whatsapp);
    useLayoutEffect(() => {
        if (!pendingFocus.current)
            return;
        formRef.current?.querySelector<HTMLElement>(`[name="${pendingFocus.current}"]`)?.focus();
        pendingFocus.current = null;
    }, [errors]);
    function update<K extends keyof EnquiryValues>(field: K, value: EnquiryValues[K]) {
        handoffLock.current = false;
        setHandoff(false);
        const next = { ...values, [field]: value };
        if (field === 'serviceId' && (!values.message.trim() || services.some(service => service.enquiryMessage === values.message))) {
            next.message = services.find(service => service.id === value)?.enquiryMessage ?? '';
        }
        setValues(next);
        if (submitted || errors[field])
            setErrors(previous => ({ ...previous, [field]: validateEnquiry(next)[field] }));
    }
    function blur(field: keyof EnquiryValues) {
        setErrors(previous => ({ ...previous, [field]: validateEnquiry(values)[field] }));
    }
    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!available || handoffLock.current)
            return;
        const nextErrors = validateEnquiry(values);
        const service = services.find(item => item.id === values.serviceId);
        if (values.serviceId && !service)
            nextErrors.serviceId = 'Choose an available service or select General enquiry.';
        setErrors(nextErrors);
        setSubmitted(true);
        const first = (Object.keys(nextErrors) as (keyof EnquiryValues)[])[0];
        if (first) {
            pendingFocus.current = first;
            return;
        }
        const destination = enquiryWhatsappUrl(clientConfig.whatsapp, values, service?.title, service ? 'service' : context, t);
        if (destination) {
            handoffLock.current = true;
            setHandoff(true);
            trackContact('enquiry_handoff', 'form');
            window.location.assign(destination);
        }
    }
    return <form ref={formRef} className="enquiry-form" onSubmit={submit} noValidate aria-labelledby={`${id}-title`}>{""}<div className="mb-8"><h2 id={`${id}-title`}>{t(copy.title)}</h2><p className="mt-3 text-secondary">{t(copy.description)}</p></div>{""}{t(!available && <p id={`${id}-unavailable`} className="enquiry-unavailable mb-8">{t(pageContent.contact.unavailable)}</p>)}{""}{t(submitted && Object.values(errors).some(Boolean) && <ValidationMessage className="mb-6">{t(copy.errorSummary)}</ValidationMessage>)}{""}<div className="grid gap-6 sm:grid-cols-2">{""}<FormInput label={t(copy.nameLabel)} name="fullName" autoComplete="name" required maxLength={100} value={values.fullName} onChange={event => update('fullName', event.target.value)} onBlur={() => blur('fullName')} error={t(errors.fullName)}/>{""}<FormInput label={t(copy.phoneLabel)} name="mobile" type="tel" inputMode="tel" autoComplete="tel" required maxLength={30} value={values.mobile} onChange={event => update('mobile', event.target.value)} onBlur={() => blur('mobile')} error={t(errors.mobile)} hint={t(copy.phoneHint)}/>{""}<div className="sm:col-span-2"><FormInput label={t(copy.emailLabel)} name="email" type="email" autoComplete="email" maxLength={254} value={values.email} onChange={event => update('email', event.target.value)} onBlur={() => blur('email')} error={t(errors.email)}/></div>{""}{t(services.length > 0 && <div className="sm:col-span-2"><SelectInput label={t("Service of Interest (optional)")} name="serviceId" value={values.serviceId ?? ''} onChange={event => update('serviceId', event.target.value)} error={t(errors.serviceId)} options={[{ value: '', label: 'General enquiry' }, ...services.map(service => ({ value: service.id, label: service.title }))]}/></div>)}{""}<div className="sm:col-span-2"><Textarea label={t(copy.messageLabel)} name="message" required maxLength={2000} value={values.message} onChange={event => update('message', event.target.value)} onBlur={() => blur('message')} error={t(errors.message)}/></div>{""}</div>{""}<div className="mt-6"><label className="consent-control" htmlFor={`${id}-consent`}><input id={`${id}-consent`} name="consent" type="checkbox" required checked={values.consent} onChange={event => update('consent', event.target.checked)} onBlur={() => blur('consent')} aria-invalid={errors.consent ? true : undefined} aria-describedby={errors.consent ? `${id}-consent-error` : undefined}/><span>{t(copy.consent)}{t(" ")}<span className="text-secondary">{t("(required)")}</span></span></label>{t(errors.consent && <ValidationMessage id={`${id}-consent-error`} className="mt-2">{t(errors.consent)}</ValidationMessage>)}</div>{""}<p className="mt-6 text-xs text-secondary" id={`${id}-privacy`}>{t(copy.privacy)}</p>{""}{/* Validate on submit before a pointer-induced blur can move this button. Keyboard focus is unchanged. */}{""}<PrimaryButton type="submit" onPointerDown={event => event.preventDefault()} className="mt-6 w-full sm:w-auto" disabled={!available || handoff} aria-describedby={`${id}-privacy${!available ? ` ${id}-unavailable` : ''}`}>{t(handoff ? 'WhatsApp handoff prepared' : available ? copy.action : copy.disabledAction)}<MessageCircle size={17} aria-hidden="true"/></PrimaryButton>{""}{t(handoff && <div className="mt-4"><p role="status">{t("Continue in WhatsApp to review and send your message. This website cannot confirm delivery.")}</p><button type="button" className="text-link min-h-12" onClick={() => { handoffLock.current = false; setHandoff(false); }}>{t("Prepare another enquiry")}</button></div>)}{""}</form>;
}

