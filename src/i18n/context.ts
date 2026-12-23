import { createContext } from 'react'
export type Language = 'en' | 'mr'
export type Translate = <T>(value: T) => T
export const LanguageContext = createContext<{ language: Language; setLanguage: (language: Language) => void; t: Translate } | null>(null)
