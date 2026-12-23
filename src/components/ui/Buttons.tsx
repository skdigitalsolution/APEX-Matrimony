import { useLanguage } from '../../i18n/useLanguage'
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Link, type LinkProps } from 'react-router-dom';
type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement>;
export function PrimaryButton({ className = '', ...props }: ButtonProps) {  return <button className={`button button-primary ${className}`} {...props}/>; }
export function SecondaryButton({ className = '', ...props }: ButtonProps) {  return <button className={`button button-secondary ${className}`} {...props}/>; }
export function OutlineButton({ className = '', ...props }: ButtonProps) {  return <button className={`button button-outline ${className}`} {...props}/>; }
export function IconButton({ label, children, className = '', ...props }: ButtonProps & {
    label: string;
    children: ReactNode;
}) {
    const { t } = useLanguage();
    return <button className={`icon-button ${className}`} aria-label={t(label)} {...props}>{t(children)}</button>;
}
export function ButtonLink({ className = '', ...props }: LinkProps) {  return <Link className={`button button-primary ${className}`} {...props}/>; }

