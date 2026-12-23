import type { BiodataValues } from '../data/biodata'
import { biodataSections } from '../data/biodata'
import type { Language, Translate } from '../i18n/context'
import { assetUrl } from './assetUrl'

async function loadBrandLogo(): Promise<HTMLImageElement | null> {
  try {
    const img = new Image()
    img.src = assetUrl('images/brand/apex-bhagya-logo.png')
    await img.decode()
    return img
  } catch {
    return null
  }
}

// Native browser text shaping preserves Devanagari conjuncts, matras and word spacing.
// The PDF contains rendered page images; it never sends data to a rendering service.
export async function downloadBiodata(values: BiodataValues, photo: string | null, language: Language, t: Translate) {
  const [{ jsPDF }, brandLogo] = await Promise.all([
    import('jspdf'),
    loadBrandLogo(),
    document.fonts.load('400 15px "Noto Sans Devanagari"', 'विवाह माहिती English'),
    document.fonts.load('500 28px "Noto Sans Devanagari"', 'एपेक्स Matrimony'),
  ])
  await document.fonts.ready
  const width = 794, height = 1123, left = 48, right = 746, bottom = 1030, scale = 1.5
  const pages: { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D }[] = []
  let ctx: CanvasRenderingContext2D
  let y = 40
  const font = (size = 15, weight = 400) => `${weight} ${size}px "Noto Sans Devanagari", sans-serif`
  const wrap = (value: string, maxWidth: number): string[] => {
    const lines: string[] = []
    for (const paragraph of value.split('\n')) {
      let line = ''
      for (const word of paragraph.split(/\s+/)) {
        const candidate = line ? `${line} ${word}` : word
        if (ctx.measureText(candidate).width <= maxWidth) { line = candidate; continue }
        if (line) { lines.push(line); line = '' }
        if (ctx.measureText(word).width <= maxWidth) { line = word; continue }
        // Split exceptionally long unbroken input only at grapheme boundaries.
        for (const { segment } of new Intl.Segmenter(language, { granularity: 'grapheme' }).segment(word)) {
          if (line && ctx.measureText(line + segment).width > maxWidth) { lines.push(line); line = '' }
          line += segment
        }
      }
      lines.push(line)
    }
    return lines
  }
  const draw = (lines: string[], x: number, top: number, lineHeight = 26) => lines.forEach((line, index) => ctx.fillText(line, x, top + index * lineHeight))
  const page = () => {
    const canvas = document.createElement('canvas'); canvas.width = Math.round(width * scale); canvas.height = Math.round(height * scale)
    const context = canvas.getContext('2d')
    if (!context) throw Error('Canvas unavailable')
    ctx = context; ctx.scale(scale, scale); ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, width, height); ctx.textBaseline = 'top'
    pages.push({ canvas, ctx })
    ctx.font = font(28, 500); ctx.fillStyle = '#711c35'; ctx.fillText(t('Apex Matrimony'), left, 40)
    if (brandLogo && brandLogo.naturalWidth > 0 && brandLogo.naturalHeight > 0) {
      const logoHeight = 46
      const logoWidth = (brandLogo.naturalWidth / brandLogo.naturalHeight) * logoHeight
      ctx.drawImage(brandLogo, right - logoWidth, 34, logoWidth, logoHeight)
    }
    ctx.font = font(14); ctx.fillStyle = '#71635d'
    ctx.fillText(`${t('Matrimonial biodata')} · ${t('Selected language')}: ${language === 'mr' ? 'मराठी' : 'English'}`, left, 90)
    y = 135
  }
  const ensure = (needed: number) => { if (y + needed > bottom) page() }
  const rule = () => { ctx.strokeStyle = '#e7dbd0'; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(left, y); ctx.lineTo(right, y); ctx.stroke() }
  try {
    page()
    if (photo) {
      const image = new Image(); image.src = photo; await image.decode()
      const ratio = Math.min(150 / image.width, 180 / image.height)
      ctx!.drawImage(image, left, y, image.width * ratio, image.height * ratio); y += 200
    }
    for (const section of biodataSections(values, t)) {
      ctx!.font = font(20, 500)
      const heading = wrap(section.title, right - left)
      ensure(heading.length * 32 + 80)
      ctx!.font = font(20, 500); ctx!.fillStyle = '#711c35'; draw(heading, left, y, 32); y += heading.length * 32 + 12
      rule(); y += 14
      for (const row of section.rows) {
        ctx!.font = font()
        const labels = wrap(row.label, 205), answers = wrap(row.value, right - left - 235)
        const rowHeight = Math.max(labels.length, answers.length) * 26 + 20
        if (rowHeight <= bottom - 135) ensure(rowHeight)
        const count = Math.max(labels.length, answers.length)
        let offset = 0
        while (offset < count) {
          if (bottom - y < 100) page()
          ctx!.font = font()
          const continuedLabel = offset ? wrap(`${row.label} (${t('continued')})`, 205) : labels
          const capacity = Math.max(continuedLabel.length, Math.floor((bottom - y - 28) / 26))
          const take = Math.min(count - offset, capacity)
          ctx!.fillStyle = '#71635d'; draw(continuedLabel, left, y)
          ctx!.fillStyle = '#29221f'; draw(answers.slice(offset, offset + take), left + 235, y)
          y += Math.max(continuedLabel.length, take) * 26 + 20; rule(); y += 8
          offset += take
          if (offset < count) page()
        }
      }
      y += 12
    }
    for (const paragraph of ['I declare that the information provided is true and accurate to the best of my knowledge.', 'A typed name is an acknowledgement, not a verified digital signature.']) {
      ctx!.font = font(); const lines = wrap(t(paragraph), right - left); ensure(lines.length * 26 + 24)
      ctx!.font = font(); ctx!.fillStyle = '#29221f'; draw(lines, left, y); y += lines.length * 26 + 24
    }
    const pdf = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4', compress: true })
    pdf.setProperties({ title: t('Matrimonial biodata'), creator: 'Apex Matrimony', subject: t('Privately prepared biodata') })
    for (const [index, item] of pages.entries()) {
      item.ctx.fillStyle = '#71635d'; item.ctx.font = font(11)
      item.ctx.fillText(`${t('Prepared locally. Not submitted.')} · ${index + 1} / ${pages.length}`, left, 1070)
      if (index) pdf.addPage()
      pdf.addImage(item.canvas.toDataURL('image/jpeg', 0.94), 'JPEG', 0, 0, pdf.internal.pageSize.getWidth(), pdf.internal.pageSize.getHeight())
    }
    pdf.save(`apex-biodata-${language}.pdf`)
  } finally { pages.forEach(({ canvas }) => { canvas.width = 0; canvas.height = 0 }) }
}
