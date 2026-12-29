import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import type { PageMeta } from '../data/pages'
import { useLanguage } from '../i18n/useLanguage'
import { localizeMeta, publicSiteUrl } from '../utils/seo'

export function usePageMeta(meta: PageMeta, noindex = false) {
  const { language } = useLanguage()
  const { pathname } = useLocation()
  useEffect(() => {
    const localized = localizeMeta(meta, language)
    document.title = localized.title
    document.querySelector('meta[name="description"]')?.setAttribute('content', localized.description)
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', localized.title)
    document.querySelector('meta[property="og:description"]')?.setAttribute('content', localized.description)
    document.querySelector('meta[property="og:locale"]')?.setAttribute('content', language === 'mr' ? 'mr_IN' : 'en_IN')
    const site = publicSiteUrl(import.meta.env.VITE_SITE_URL)
    const path = pathname.replace(import.meta.env.BASE_URL.replace(/\/$/, ''), '').replace(/^\/+|\/+$/g, '')
    const canonical = site && !noindex ? new URL(path ? `${path}/` : '', site).href : null
    for (const [selector, attribute] of [['link[rel="canonical"]', 'href'], ['meta[property="og:url"]', 'content']] as const) {
      const element = document.querySelector(selector)
      if (element && canonical) element.setAttribute(attribute, canonical)
      else if (element) element.remove()
    }
    let robots = document.querySelector<HTMLMetaElement>('meta[name="robots"]')
    if (noindex) {
      if (!robots) { robots = document.createElement('meta'); robots.name = 'robots'; document.head.appendChild(robots) }
      robots.content = 'noindex, follow'
    } else robots?.remove()
  }, [meta.title, meta.description, language, pathname, noindex])
}
