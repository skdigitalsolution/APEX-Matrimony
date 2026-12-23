import sharp from 'sharp'
import { copyFile, mkdir, readFile, stat, writeFile } from 'node:fs/promises'

const SOURCE_LOGO = 'assets-source/brand/apex-bhagya-logo.jpg'
const UPLOADED_LOGO = 'C:/Users/Home/.gemini/antigravity/brain/ab7636a6-789d-435e-856a-3caffda5f0fb/.user_uploaded/media_1798008807179_dc73f866.jpg'

async function ensureSourceLogo() {
  await mkdir('assets-source/brand', { recursive: true })
  try {
    await stat(SOURCE_LOGO)
  } catch {
    await copyFile(UPLOADED_LOGO, SOURCE_LOGO)
  }
}

await ensureSourceLogo()
await mkdir('public/images/brand', { recursive: true })
await mkdir('public/favicon', { recursive: true })
await mkdir('public/images/social', { recursive: true })

// Tight crop around the supplied Apex Bhagya lockup (1806x554).
const crop = { left: 35, top: 39, width: 1806, height: 554 }
const { data, info } = await sharp(SOURCE_LOGO).extract(crop).raw().toBuffer({ resolveWithObject: true })

const bg = [253, 247, 235]
const maroonRef = [104, 1, 28]
const goldRef = [187, 129, 6]
const darkBuf = Buffer.alloc(info.width * info.height * 4)
const lightBuf = Buffer.alloc(info.width * info.height * 4)

for (let i = 0, j = 0; i < data.length; i += 3, j += 4) {
  const r = data[i], g = data[i + 1], b = data[i + 2]
  const dr = bg[0] - r, dg = bg[1] - g, db = bg[2] - b
  const dist = Math.sqrt(dr * dr + dg * dg + db * db)

  let alpha = 0
  if (dist > 18) {
    const isMaroonBranch = dg > db * 0.92
    const ref = isMaroonBranch ? maroonRef : goldRef
    const refDist = Math.sqrt((bg[0] - ref[0]) ** 2 + (bg[1] - ref[1]) ** 2 + (bg[2] - ref[2]) ** 2)
    alpha = Math.min(1, dist / refDist)
    if (alpha > 0.92) alpha = 1
  }

  let fr = r, fg = g, fb = b
  if (alpha > 0.02) {
    fr = Math.min(255, Math.max(0, Math.round((r - (1 - alpha) * bg[0]) / alpha)))
    fg = Math.min(255, Math.max(0, Math.round((g - (1 - alpha) * bg[1]) / alpha)))
    fb = Math.min(255, Math.max(0, Math.round((b - (1 - alpha) * bg[2]) / alpha)))
  }
  const a8 = Math.round(alpha * 255)
  darkBuf[j] = fr; darkBuf[j + 1] = fg; darkBuf[j + 2] = fb; darkBuf[j + 3] = a8

  const maroonScore = alpha > 0.02 ? Math.min(1, Math.max(0, (80 - fg) / 40)) : 0
  const branchMaroon = (dg > db * 0.96 && dist > 18) ? 1 : 0
  const mw = Math.max(maroonScore, branchMaroon * (1 - Math.min(1, Math.max(0, (fg - 55) / 50))))
  const gw = 1 - mw

  const goldR = Math.min(255, Math.round(fr * 1.13))
  const goldG = Math.min(255, Math.round(fg * 1.25))
  const goldB = Math.min(255, Math.round(Math.max(fb, 48) * 1.2))
  lightBuf[j] = Math.round(mw * 255 + gw * goldR)
  lightBuf[j + 1] = Math.round(mw * 249 + gw * goldG)
  lightBuf[j + 2] = Math.round(mw * 241 + gw * goldB)
  lightBuf[j + 3] = a8
}

await sharp(darkBuf, { raw: { width: info.width, height: info.height, channels: 4 } }).png({ compressionLevel: 9 }).toFile('public/images/brand/apex-bhagya-logo.png')
await sharp(darkBuf, { raw: { width: info.width, height: info.height, channels: 4 } }).webp({ quality: 95, alphaQuality: 100 }).toFile('public/images/brand/apex-bhagya-logo.webp')
await sharp(lightBuf, { raw: { width: info.width, height: info.height, channels: 4 } }).png({ compressionLevel: 9 }).toFile('public/images/brand/apex-bhagya-logo-light.png')
await sharp(lightBuf, { raw: { width: info.width, height: info.height, channels: 4 } }).webp({ quality: 95, alphaQuality: 100 }).toFile('public/images/brand/apex-bhagya-logo-light.webp')

// Extract the mandap emblem (left 642px) and compose square favicons on warm ivory.
const markBuffer = await sharp('public/images/brand/apex-bhagya-logo.png')
  .extract({ left: 0, top: 0, width: 642, height: 554 })
  .resize(152, 152, { fit: 'contain', background: { r: 255, g: 249, b: 241, alpha: 0 } })
  .png()
  .toBuffer()

const appleIcon = await sharp({ create: { width: 180, height: 180, channels: 4, background: '#FFF9F1' } })
  .composite([{ input: markBuffer, left: 14, top: 14 }])
  .png({ compressionLevel: 9 })
  .toBuffer()

await writeFile('public/favicon/apple-touch-icon.png', appleIcon)
await sharp(appleIcon).resize(32, 32).png({ compressionLevel: 9 }).toFile('public/favicon/favicon-32.png')
const markBase64 = (await readFile('public/favicon/apple-touch-icon.png')).toString('base64')
const faviconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180"><rect width="180" height="180" rx="18" fill="#FFF9F1"/><image href="data:image/png;base64,${markBase64}" width="180" height="180"/></svg>`
await writeFile('public/favicon/favicon.svg', faviconSvg)

// 1200x630 social sharing card featuring the official light logo lockup.
const socialLogo = await sharp('public/images/brand/apex-bhagya-logo-light.png')
  .resize(520, null, { fit: 'inside' })
  .png()
  .toBuffer()
const socialOverlay = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
<defs><linearGradient id="shade"><stop offset="0.35" stop-color="#481222" stop-opacity="0.95"/><stop offset="1" stop-color="#481222" stop-opacity="0.2"/></linearGradient></defs>
<rect width="1200" height="630" fill="url(#shade)"/><rect x="35" y="35" width="1130" height="560" fill="none" stroke="#b68a49" stroke-opacity="0.6"/>
<path d="M90 344h110" stroke="#b68a49"/>
<text x="90" y="400" fill="#fff9f1" font-family="Georgia,serif" font-size="34">Where Beautiful Journeys Begin</text>
<text x="90" y="555" fill="#f2e8db" font-family="Arial,sans-serif" font-size="15">AI-generated wedding inspiration</text></svg>`
const photo = await sharp('public/images/wedding/closing-cta.webp').resize(1200, 630, { fit: 'cover' }).toBuffer()
const composites = [
  { input: Buffer.from(socialOverlay) },
  { input: socialLogo, left: 85, top: 120 },
]
await sharp(photo).composite(composites).png({ compressionLevel: 9 }).toFile('public/images/social/apex-matrimony.png')
await sharp(photo).composite(composites).webp({ quality: 85, effort: 5 }).toFile('public/images/social/apex-matrimony.webp')

console.log('Prepared official Apex Bhagya transparent logos, favicons, and 1200x630 social sharing card.')
