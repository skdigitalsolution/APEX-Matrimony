import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { homeContent } from './src/data/home.ts'
import { pageContent, enquiryPageContent, type PageMeta } from './src/data/pages.ts'
import { clientConfig } from './src/config/client.ts'
import { localizeMeta, publicSiteUrl } from './src/utils/seo.ts'

let publicBase = '/'
let site: URL | null = null
const escapeHtml = (value: string) => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
const pages: Record<string, PageMeta> = { '': homeContent.meta, about: pageContent.about.meta, enquiry: enquiryPageContent.meta, 'thank-you': { title: 'Thank You! | Apex Bhagya', description: 'Registration confirmation.' } }
function withMeta(html: string, path: string) {
  const known = Object.hasOwn(pages, path)
  const noindex = !known || path === 'thank-you'
  const meta = localizeMeta(pages[path] ?? { title: 'Page not found | Apex Bhagya', description: 'The requested page could not be found.' }, 'mr')
  const asset = (path: string) => `${publicBase}${path.replace(/^\/+/, '')}`
  const tags = [
    `<link data-seo rel="icon" href="${asset('favicon/favicon.svg')}" type="image/svg+xml" />`,
    `<link data-seo rel="icon" href="${asset('favicon/favicon-32.png')}" type="image/png" sizes="32x32" />`,
    `<link data-seo rel="apple-touch-icon" href="${asset('favicon/apple-touch-icon.png')}" />`,
    `<meta data-seo property="og:type" content="website" />`,
    `<meta data-seo property="og:site_name" content="Apex Bhagya" />`,
    `<meta data-seo property="og:locale" content="mr_IN" />`,
    `<meta data-seo property="og:title" content="${escapeHtml(meta.title)}" />`,
    `<meta data-seo property="og:description" content="${escapeHtml(meta.description)}" />`,
    `<meta data-seo name="twitter:card" content="summary_large_image" />`,
  ]
  if (noindex) tags.push('<meta data-seo name="robots" content="noindex, follow" />')
  if (site) {
    const url = new URL(path ? `${path}/` : '', site).href
    const image = new URL('images/social/apex-matrimony.png', site).href
    if (!noindex) tags.push(`<link data-seo rel="canonical" href="${escapeHtml(url)}" />`, `<meta data-seo property="og:url" content="${escapeHtml(url)}" />`)
    tags.push(`<meta data-seo property="og:image" content="${escapeHtml(image)}" />`, `<meta data-seo property="og:image:width" content="1200" />`, `<meta data-seo property="og:image:height" content="630" />`, `<meta data-seo property="og:image:alt" content="Apex Bhagya matrimonial services" />`, `<meta data-seo name="twitter:image" content="${escapeHtml(image)}" />`)
  }
  if (path === '') {
    tags.push(`<link data-seo rel="preload" as="image" href="${asset('images/hero/apex-mobile.webp')}" media="(max-width: 767px)" fetchpriority="high" />`, `<link data-seo rel="preload" as="image" href="${asset('images/hero/apex-desktop.webp')}" media="(min-width: 768px)" fetchpriority="high" />`)
    const organization = { '@context': 'https://schema.org', '@type': 'Organization', name: clientConfig.businessName, telephone: '+91 9969324544', ...(site ? { url: site.href, logo: new URL(clientConfig.logo!.src, site).href } : {}) }
    tags.push(`<script data-seo type="application/ld+json">${JSON.stringify(organization).replaceAll('<', '\\u003c')}</script>`)
  }
  return html.replace(/<(?:link|meta) data-seo[^>]*>\s*/g, '').replace(/<script data-seo type="application\/ld\+json">.*?<\/script>\s*/g, '')
    .replace(/<title>.*?<\/title>/, `<title>${escapeHtml(meta.title)}</title>`)
    .replace(/<meta name="description" content="[^"]*"\s*\/>/, `<meta name="description" content="${escapeHtml(meta.description)}" />`)
    .replace('</head>', `${tags.join('\n    ')}\n  </head>`)
}

export default defineConfig({
  base: '/',
  server: { proxy: { '/api/enquiry': 'http://127.0.0.1:3001' } },
  build: { rolldownOptions: { output: { codeSplitting: { groups: [
    { name: 'react-vendor', test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/, priority: 2 },
    { name: 'motion-vendor', test: /node_modules[\\/](framer-motion|motion-dom|motion-utils)[\\/]/, priority: 1 },
    { name: 'form-vendor', test: /node_modules[\\/](react-hook-form|@hookform[\\/]resolvers|zod)[\\/]/, priority: 1 },
  ] } } } },
  plugins: [react(), tailwindcss(), {
    name: 'homepage-metadata',
    configResolved(config) {
      publicBase = config.base
      const configured = config.env.VITE_SITE_URL || clientConfig.siteUrl || undefined
      site = publicSiteUrl(configured)
      if (configured && !site) throw new Error('VITE_SITE_URL must be a valid HTTPS public base URL without credentials, query or fragment')
    },
    transformIndexHtml(html, context) {
      const path = (context.originalUrl ?? context.path).split('?')[0].replace(/^\/+|\/+$/g, '')
      const base = publicBase.replace(/^\/+|\/+$/g, '')
      const relative = base && (path === base || path.startsWith(`${base}/`)) ? path.slice(base.length).replace(/^\//, '') : path
      return withMeta(html, relative === 'index.html' ? '' : relative)
    },
    generateBundle: { order: 'post', handler(_options, bundle) {
      const entry = bundle['index.html']
      if (!entry || entry.type !== 'asset') return
      const html = String(entry.source)
      for (const path of ['about', 'enquiry', 'thank-you']) this.emitFile({ type: 'asset', fileName: `${path}/index.html`, source: withMeta(html, path) })
      if (site) {
        const urls = ['', 'about/', 'enquiry/'].map(path => `<url><loc>${escapeHtml(new URL(path, site!).href)}</loc></url>`).join('\n')
        this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n` })
        const robots = bundle['robots.txt']
        const contents = `User-agent: *\nAllow: /\nDisallow: ${publicBase}design-system\nSitemap: ${new URL('sitemap.xml', site).href}\n`
        if (robots && robots.type === 'asset') robots.source = contents
        else this.emitFile({ type: 'asset', fileName: 'robots.txt', source: contents })
      }
    } },
  }],
})
