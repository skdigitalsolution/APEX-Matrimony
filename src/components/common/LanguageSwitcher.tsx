import { useLanguage } from '../../i18n/useLanguage'
export function LanguageSwitcher() {
  const { language, setLanguage, t } = useLanguage()
  return <div className="language-switcher" role="group" aria-label={t('Choose language')}>
    <button type="button" lang="en" aria-pressed={language === 'en'} onClick={() => setLanguage('en')}>English</button><span aria-hidden="true">|</span>
    <button type="button" lang="mr" aria-pressed={language === 'mr'} onClick={() => setLanguage('mr')}>मराठी</button>
  </div>
}

