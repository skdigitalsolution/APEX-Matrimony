import { useEffect } from 'react'
import type { PageMeta } from '../data/pages'
import { useLanguage } from '../i18n/useLanguage'
export function usePageMeta(meta: PageMeta) {
  const { t, language } = useLanguage()
  useEffect(() => {
    document.title = t(meta.title)
    const element = document.querySelector<HTMLMetaElement>('meta[name="description"]')
    const previous = element?.content
    if (element) element.content = t(meta.description)
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', t(meta.title))
    document.querySelector('meta[property="og:description"]')?.setAttribute('content', t(meta.description))
    document.querySelector('meta[property="og:site_name"]')?.setAttribute('content', t('Apex Matrimony'))
    document.querySelector('meta[property="og:image:alt"]')?.setAttribute('content', t('Apex Matrimony wordmark with AI-generated wedding inspiration'))
    return () => { if (element && previous !== undefined) element.content = previous }
  }, [meta.title, meta.description, t, language])
}

