import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { LanguageContext, type Language, type Translate } from './context'
import { mr } from './mr'
import { en } from './en'

export const languageStorageKey = 'apex-language'
export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>(() => {
    try { return localStorage.getItem(languageStorageKey) === 'en' ? 'en' : 'mr' } catch { return 'mr' }
  })
  const t: Translate = useCallback(<T,>(value: T): T => {
    if (typeof value !== 'string') return value
    const key = value.trim()
    if (language === 'en') return (key ? value.replace(key, en[key] ?? key) : value) as T
    const translated = mr[key]
    if (translated) return value.replace(key, translated) as T
    const newTab = ' (opens in a new tab)'
    if (value.endsWith(newTab)) return (value.slice(0, -newTab.length) + ' (नव्या टॅबमध्ये उघडेल)') as T
    // Variable labels composed from approved content keep their dynamic part intact.
    for (const [prefix, target] of [['View photograph: ', 'छायाचित्र पाहा: '], ['Enquire about ', 'चौकशी: '], ['Service ', 'सेवा ']] as const) {
      if (value.startsWith(prefix)) return (target + (mr[value.slice(prefix.length)] ?? value.slice(prefix.length))) as T
    }
    return value
  }, [language])
  useEffect(() => {
    document.documentElement.lang = language
    try { localStorage.setItem(languageStorageKey, language) } catch { /* Preference storage is optional. */ }
  }, [language])
  return <LanguageContext.Provider value={{ language, setLanguage, t }}>{children}</LanguageContext.Provider>
}
