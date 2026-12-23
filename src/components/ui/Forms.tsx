import { useLanguage } from '../../i18n/useLanguage'
import { useId, type InputHTMLAttributes, type TextareaHTMLAttributes, type SelectHTMLAttributes } from 'react';
import { ValidationMessage } from './ValidationMessage';
type Field = {
    label: string;
    hint?: string;
    error?: string;
};
function FieldNote({ id, hint, error }: {
    id: string;
    hint?: string;
    error?: string;
}) {
    const { t } = useLanguage();
    return <>{t(hint && <p id={`${id}-hint`} className="field-note">{t(hint)}</p>)}{t(error && <ValidationMessage key={error} id={`${id}-error`}>{t(error)}</ValidationMessage>)}</>;
}
function describedBy(id: string, hint?: string, error?: string) { return [hint ? `${id}-hint` : '', error ? `${id}-error` : ''].filter(Boolean).join(' ') || undefined; }
export function FormInput({ label, hint, error, id, ...props }: Field & InputHTMLAttributes<HTMLInputElement>) {
    const { t } = useLanguage();
    const generated = useId();
    const fieldId = id ?? generated;
    return <div className="form-field"><label htmlFor={fieldId}>{t(label)}{t(props.required && <span>{t(" (required)")}</span>)}</label><input {...props} id={fieldId} className={`form-control ${props.className ?? ''}`} aria-invalid={error ? true : undefined} aria-describedby={describedBy(fieldId, hint, error)}/><FieldNote id={fieldId} hint={t(hint)} error={t(error)}/></div>;
}
export function Textarea({ label, hint, error, id, ...props }: Field & TextareaHTMLAttributes<HTMLTextAreaElement>) {
    const { t } = useLanguage();
    const generated = useId();
    const fieldId = id ?? generated;
    return <div className="form-field"><label htmlFor={fieldId}>{t(label)}{t(props.required && <span>{t(" (required)")}</span>)}</label><textarea rows={4} {...props} id={fieldId} className={`form-control ${props.className ?? ''}`} aria-invalid={error ? true : undefined} aria-describedby={describedBy(fieldId, hint, error)}/><FieldNote id={fieldId} hint={t(hint)} error={t(error)}/></div>;
}
export function SelectInput({ label, hint, error, id, options, ...props }: Field & SelectHTMLAttributes<HTMLSelectElement> & {
    options: {
        value: string;
        label: string;
    }[];
}) {
    const { t } = useLanguage();
    const generated = useId();
    const fieldId = id ?? generated;
    return <div className="form-field"><label htmlFor={fieldId}>{t(label)}{t(props.required && <span>{t(" (required)")}</span>)}</label><select {...props} id={fieldId} className={`form-control ${props.className ?? ''}`} aria-invalid={error ? true : undefined} aria-describedby={describedBy(fieldId, hint, error)}>{t(options.map(option => <option key={option.value} value={option.value}>{t(option.label)}</option>))}</select><FieldNote id={fieldId} hint={t(hint)} error={t(error)}/></div>;
}

