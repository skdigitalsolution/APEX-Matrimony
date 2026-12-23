import { LanguageProvider } from './i18n/LanguageProvider'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './styles/global.css'

try { document.documentElement.lang = localStorage.getItem('apex-language') === 'en' ? 'en' : 'mr' } catch { document.documentElement.lang = 'mr' }

createRoot(document.getElementById('root')!).render(<StrictMode><LanguageProvider><App /></LanguageProvider></StrictMode>)


