import sharp from 'sharp'
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

// Deterministic, build-time image optimization; originals are never served.
const root = new URL('../', import.meta.url)
const sourceDir = new URL('assets-source/phase06/', root)
const outputDir = new URL('public/images/wedding/', root)
await mkdir(outputDir, { recursive: true })
const plans = [
  ['hero-desktop', 1920, 1080, 'AI-generated Maharashtrian couple in burgundy Paithani and ivory attire beneath jasmine garlands', 'Home desktop hero', '100vw'],
  ['hero-mobile', 1080, 1350, 'AI-generated Maharashtrian bride and groom in a softly lit courtyard', 'Dedicated mobile hero', '100vw'],
  ['home-introduction', 1000, 1200, 'AI-generated bride wearing an emerald Paithani saree and traditional Maharashtrian jewellery', 'Home introduction', '(min-width: 1024px) 470px, (min-width: 768px) 45vw, 100vw'],
  ['why-choose', 1200, 900, 'AI-generated bridal preparation with jasmine flowers and Paithani silk', 'Why Choose Us — prepared, business claims remain hidden', '50vw'],
  ['closing-cta', 1600, 700, 'AI-generated jasmine flowers and brass lamp in a warm wedding courtyard', 'Home closing CTA', '100vw'],
  ['about-banner', 1600, 600, 'AI-generated traditional courtyard decorated with jasmine flowers', 'About hero', '100vw'],
  ['about-editorial', 1000, 1200, 'AI-generated couple in traditional nauvari and ivory wedding attire', 'About editorial portrait', '(min-width: 768px) 45vw, 100vw'],
  ['services-banner', 1600, 600, 'AI-generated Paithani silk, green glass bangles and jasmine still life', 'Services banner', '100vw'],
  ['process-banner', 1600, 600, 'AI-generated floral mandap framed by warm stone columns', 'How It Works banner', '100vw'],
  ['contact-support', 1000, 1200, 'AI-generated brass bowl with floating flowers beside a carved wedding doorway', 'Contact supporting image', '(min-width: 1024px) 35vw, 100vw'],
  ['gallery-ceremony', 1200, 800, 'AI-generated Maharashtrian wedding scene with an antarpat cloth and mundavalya', 'Wedding inspiration gallery', '(min-width: 768px) 45vw, 100vw'],
  ['gallery-nauvari', 900, 1200, 'AI-generated bridal portrait showing a plum nauvari saree and jasmine bun', 'Wedding inspiration gallery', '(min-width: 768px) 30vw, 50vw'],
  ['gallery-mandap', 1200, 800, 'AI-generated jasmine mandap and brass lamps at dusk', 'Wedding inspiration gallery', '(min-width: 768px) 45vw, 100vw'],
  ['gallery-paithani', 900, 1200, 'AI-generated close-up of Paithani zari, green bangles and traditional jewellery', 'Wedding inspiration gallery', '(min-width: 768px) 30vw, 50vw'],
  ['gallery-details', 1200, 800, 'AI-generated brass thali with turmeric, kumkum, betel leaves and jasmine', 'Wedding inspiration gallery', '(min-width: 768px) 45vw, 100vw'],
  ['gallery-couple', 1200, 800, 'AI-generated couple in Maharashtrian attire walking through a courtyard', 'Wedding inspiration gallery', '(min-width: 768px) 45vw, 100vw'],
]
const catalogue = {}
const rows = []
const sizeRows = []
let originalsTotal = 0
let primaryTotal = 0
for (const [id, width, height, alt, placement, sizes] of plans) {
  const input = new URL(`${id}.png`, sourceDir)
  const originalSize = (await stat(input)).size
  const originalMeta = await sharp(fileURLToPath(input)).metadata()
  originalsTotal += originalSize
  const pending = id === 'why-choose'
  const destination = pending ? new URL('assets-source/phase06/prepared/', root) : outputDir
  await mkdir(destination, { recursive: true })
  const variants = []
  const widths = [...new Set([480, 768, ...(width > 1200 ? [1200] : []), width])].filter(size => size <= width)
  let primarySize = 0
  for (const variantWidth of widths) {
    const variantHeight = Math.round(height * variantWidth / width)
    const filename = variantWidth === width ? `${id}.webp` : `${id}-${variantWidth}.webp`
    const output = new URL(filename, destination)
    const info = await sharp(fileURLToPath(input)).rotate().resize(variantWidth, variantHeight, { fit: 'cover', position: height > width ? 'north' : 'centre' }).webp({ quality: 81, effort: 5 }).toFile(fileURLToPath(output))
    const prefix = pending ? 'assets-source/phase06/prepared/' : 'public/images/wedding/'
    sizeRows.push(`| ${prefix}${filename} | ${info.width} × ${info.height} | ${(info.size / 1024).toFixed(1)} KiB | ${placement} |`)
    if (variantWidth === width) primarySize = info.size
    variants.push({ src: `images/wedding/${filename}`, width: info.width })
  }
  primaryTotal += primarySize
  if (!pending) catalogue[id] = {
    src: `images/wedding/${id}.webp`, alt, width, height, approved: !pending,
    provenance: 'Original built-in imagegen output; illustrative use authorized by the Phase 06 brief. Final client art-direction review pending. Not actual customers or business premises.',
    assetId: `phase06-${id}`, variants, sizes: id.startsWith('gallery-') ? '(min-width: 1024px) 30vw, 50vw' : sizes,
    position: id === 'hero-desktop' ? 'right 30%' : id === 'contact-support' ? 'center bottom' : height > width ? 'center top' : 'center',
  }
  rows.push(`| ${id}.webp | ${placement} | ${width} × ${height} | ${(originalSize / 1024).toFixed(1)} KiB (${originalMeta.width} × ${originalMeta.height} PNG) | ${(primarySize / 1024).toFixed(1)} KiB | ${pending ? 'Prepared only; not shipped or published' : 'Illustrative use authorized; final client review pending'} |`)
}
const file = `// Generated by scripts/optimize-visual-assets.mjs.\nimport type { HomeImage } from './home'\nexport const visualAssets = ${JSON.stringify(catalogue, null, 2)} satisfies Record<string, HomeImage>\n`
await writeFile(new URL('src/data/visual-assets.ts', root), file)
await writeFile(new URL('docs/visual-asset-sizes.md', root), `# Phase 06 measured asset sizes\n\nOriginals are retained outside public/ for reproducibility. Pixel dimensions may be resampled to the requested deliverable sizes; source dimensions are shown explicitly. Sources are original built-in imagegen outputs, not licensed stock or client photography.\n\n| Image | Use | Delivered dimensions | Before | After (primary WebP) | Publication status |\n| --- | --- | --- | --- | --- | --- |\n${rows.join('\n')}\n\nOriginal PNG total: ${(originalsTotal / 1024 / 1024).toFixed(2)} MiB. Primary WebP total (including prepared Why Choose Us asset): ${(primaryTotal / 1024 / 1024).toFixed(2)} MiB. Primary reduction: ${(100 * (1 - primaryTotal / originalsTotal)).toFixed(1)}%. Responsive variants are separate renditions, not distinct photographs.\n\n## Every optimized rendition\n\n| File | Dimensions | Size | Placement |\n| --- | --- | --- | --- |\n${sizeRows.join('\n')}\n`)
console.log(`Optimized ${plans.length} distinct assets. Original PNG ${(originalsTotal / 1048576).toFixed(2)} MiB; primary WebP ${(primaryTotal / 1048576).toFixed(2)} MiB.`)
// Confirm that the generated file is fully written before subsequent build steps.
await readFile(new URL('src/data/visual-assets.ts', root), 'utf8')
