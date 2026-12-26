import { mr } from './src/i18n/mr.ts'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { homeContent, type HomeImage } from './src/data/home.ts'
import { pageContent, enquiryPageContent, type PageMeta } from './src/data/pages.ts'
import { clientConfig } from './src/config/client.ts'

let publicBase = '/'

function escapeHtml(value: string) {
  return value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
}
function withMeta(html: string, meta: PageMeta, image?: HomeImage | null, mobileImage?: HomeImage | null) {
  meta = { title: mr[meta.title] ?? meta.title, description: mr[meta.description] ?? meta.description }
  const assetPath = (path: string) => `${publicBase}${path.replace(/^\/+/, '')}`
  const tags = [
    `<link data-visual-head rel="icon" href="${assetPath('favicon/favicon.svg')}" type="image/svg+xml" />`,
    `<link data-visual-head rel="icon" href="${assetPath('favicon/favicon-32.png')}" type="image/png" sizes="32x32" />`,
    `<link data-visual-head rel="apple-touch-icon" href="${assetPath('favicon/apple-touch-icon.png')}" />`,
    `<meta data-visual-head property="og:type" content="website" />`,
    `<meta data-visual-head property="og:site_name" content="${escapeHtml(mr[clientConfig.businessName] ?? clientConfig.businessName)}" />`,
    `<meta data-visual-head property="og:title" content="${escapeHtml(meta.title)}" />`,
    `<meta data-visual-head property="og:description" content="${escapeHtml(meta.description)}" />`,
  ]
  if (clientConfig.siteUrl && /^https:\/\//.test(clientConfig.siteUrl)) {
    const shareImage = new URL(assetPath('images/social/apex-matrimony.png'), clientConfig.siteUrl).href
    tags.push(`<meta data-visual-head property="og:image" content="${escapeHtml(shareImage)}" />`, `<meta data-visual-head name="twitter:card" content="summary_large_image" />`, `<meta data-visual-head name="twitter:image" content="${escapeHtml(shareImage)}" />`, `<meta data-visual-head property="og:image:width" content="1200" />`, `<meta data-visual-head property="og:image:height" content="630" />`, `<meta data-visual-head property="og:image:alt" content="Apex Bhagya wordmark with AI-generated wedding inspiration" />`)
  }
  const preload = (asset: HomeImage, media?: string) => {
    const sources = asset.variants?.map(variant => `${assetPath(variant.src)} ${variant.width}w`).join(', ')
    tags.push(`<link data-visual-head rel="preload" as="image" href="${assetPath(asset.src)}"${sources ? ` imagesrcset="${sources}" imagesizes="${asset.sizes ?? '100vw'}"` : ''}${media ? ` media="${media}"` : ''} fetchpriority="high" />`)
  }
  if (image) preload(image, mobileImage ? '(min-width: 1024px)' : undefined)
  if (mobileImage) preload(mobileImage, '(max-width: 1023px)')
  return html.replace(/<(?:link|meta) data-visual-head[^>]*>\s*/g, '')
    .replace(/<title>.*?<\/title>/, `<title>${escapeHtml(meta.title)}</title>`)
    .replace(/<meta name="description" content="[^"]*"\s*\/>/, `<meta name="description" content="${escapeHtml(meta.description)}" />`)
    .replace('</head>', `${tags.join('\n    ')}\n  </head>`)
}

export default defineConfig({
  base: '/',
  server: { proxy: { '/api/enquiry': 'http://127.0.0.1:3001' } },
  build: {
    rolldownOptions: { output: { codeSplitting: { groups: [
      { name: 'react-vendor', test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/, priority: 2 },
      { name: 'motion-vendor', test: /node_modules[\\/](framer-motion|motion-dom|motion-utils)[\\/]/, priority: 1 },
      { name: 'form-vendor', test: /node_modules[\\/](react-hook-form|@hookform[\\/]resolvers|zod)[\\/]/, priority: 1 },
    ] } } },
  },
  plugins: [react(), tailwindcss(), {
    name: 'homepage-metadata',
    configResolved(config) { publicBase = config.base },
    transformIndexHtml(html, context) {
      const path = (context.originalUrl ?? context.path).split('?')[0].replace(publicBase, '').replace(/\/$/, '')
      const page = ({ about: pageContent.about, services: pageContent.services, 'how-it-works': pageContent.howItWorks, contact: pageContent.contact, enquiry: enquiryPageContent } as Record<string, { meta: PageMeta; hero: { image?: HomeImage } }>)[path]
      return page ? withMeta(html, page.meta, page.hero.image) : withMeta(html, homeContent.meta, homeContent.hero.image, homeContent.hero.mobileImage)
    },
    generateBundle: {
      order: 'post',
      handler(_options, bundle) {
        const entry = bundle['index.html']
        if (!entry || entry.type !== 'asset') return
        const html = String(entry.source)
        const pages = { about: pageContent.about, services: pageContent.services, 'how-it-works': pageContent.howItWorks, contact: pageContent.contact, enquiry: enquiryPageContent }
        for (const [path, content] of Object.entries(pages)) {
          this.emitFile({ type: 'asset', fileName: `${path}/index.html`, source: withMeta(html, content.meta, 'image' in content.hero ? content.hero.image : undefined) })
        }
      },
    },
  }],
})
