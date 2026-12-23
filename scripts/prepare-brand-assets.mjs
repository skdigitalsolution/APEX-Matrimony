import sharp from 'sharp'
import { mkdir, writeFile } from 'node:fs/promises'

await mkdir('public/favicon', { recursive: true })
await mkdir('public/images/social', { recursive: true })
// Provisional favicon derived from the existing text wordmark, not an official logo.
const favicon = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180"><rect width="180" height="180" rx="12" fill="#481222"/><text x="90" y="132" text-anchor="middle" fill="#fff9f1" font-family="Georgia,serif" font-size="140">A</text></svg>'
await writeFile('public/favicon/favicon.svg', favicon)
await sharp(Buffer.from(favicon)).resize(32, 32).png().toFile('public/favicon/favicon-32.png')
await sharp(Buffer.from(favicon)).resize(180, 180).png().toFile('public/favicon/apple-touch-icon.png')
const social = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
<defs><linearGradient id="shade"><stop offset="0.3" stop-color="#481222"/><stop offset="1" stop-color="#481222" stop-opacity="0.15"/></linearGradient></defs>
<rect width="1200" height="630" fill="url(#shade)"/><rect x="35" y="35" width="1130" height="560" fill="none" stroke="#b68a49" stroke-opacity="0.6"/>
<text x="85" y="245" fill="#fff9f1" font-family="Georgia,serif" font-size="106" letter-spacing="6">APEX</text>
<text x="90" y="298" fill="#fff9f1" font-family="Arial,sans-serif" font-size="22" letter-spacing="9">MATRIMONY</text>
<path d="M90 344h110" stroke="#b68a49"/>
<text x="90" y="400" fill="#fff9f1" font-family="Georgia,serif" font-size="34">Where Beautiful Journeys Begin</text>
<text x="90" y="555" fill="#f2e8db" font-family="Arial,sans-serif" font-size="15">AI-generated wedding inspiration</text></svg>`
const photo = await sharp('public/images/wedding/closing-cta.webp').resize(1200, 630, { fit: 'cover' }).toBuffer()
await sharp(photo).composite([{ input: Buffer.from(social) }]).png({ compressionLevel: 9 }).toFile('public/images/social/apex-matrimony.png')
await sharp(photo).composite([{ input: Buffer.from(social) }]).webp({ quality: 85, effort: 5 }).toFile('public/images/social/apex-matrimony.webp')
console.log('Prepared provisional wordmark favicon and 1200x630 PNG/WebP social sharing card.')
