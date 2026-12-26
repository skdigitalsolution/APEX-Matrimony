import type { BiodataValues } from '../data/biodata'
import { biodataSections } from '../data/biodata'
import type { Language, Translate } from '../i18n/context'
import { assetUrl } from './assetUrl'
import { biodataFilename } from './biodataFilename'
import type { KundliUpload } from './kundli'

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
export async function createBiodataPdf(values: BiodataValues, photo: string | null, language: Language, t: Translate, kundli: KundliUpload | null = null) {
  const [{ jsPDF }, brandLogo] = await Promise.all([
    import('jspdf'),
    loadBrandLogo(),
    document.fonts.load('400 15px "Noto Sans Devanagari"', 'विवाह माहिती English'),
    document.fonts.load('500 28px "Noto Sans Devanagari"', 'एपेक्स Bhagya'),
  ])
  await document.fonts.ready
  const width = 794, height = 1123, left = 48, right = 746, bottom = 1030, scale = 2
  const pages: { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D }[] = []
  let ctx: CanvasRenderingContext2D
  let y = 40
  const font = (size = 11, weight = 400) => `${weight} ${size}px "Noto Sans Devanagari", sans-serif`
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
  const draw = (lines: string[], x: number, top: number, lineHeight = 15) => lines.forEach((line, index) => ctx.fillText(line, x, top + index * lineHeight))
  const page = () => {
    const canvas = document.createElement('canvas'); canvas.width = Math.round(width * scale); canvas.height = Math.round(height * scale)
    const context = canvas.getContext('2d')
    if (!context) throw Error('Canvas unavailable')
    ctx = context; ctx.scale(scale, scale); ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, width, height); ctx.textBaseline = 'top'
    pages.push({ canvas, ctx })
    ctx.font = font(26, 500); ctx.fillStyle = '#711c35'; ctx.fillText(t('Apex Bhagya'), left, 38)
    if (brandLogo && brandLogo.naturalWidth > 0 && brandLogo.naturalHeight > 0) {
      const logoHeight = 42
      const logoWidth = (brandLogo.naturalWidth / brandLogo.naturalHeight) * logoHeight
      ctx.drawImage(brandLogo, right - logoWidth, 34, logoWidth, logoHeight)
    }
    ctx.font = font(13); ctx.fillStyle = '#71635d'
    ctx.fillText(`${t('Matrimonial biodata')} · ${t('Selected language')}: ${language === 'mr' ? 'मराठी' : 'English'}`, left, 80)
    y = 114
  }
  const ensure = (needed: number) => { if (y + needed > bottom) page() }
  const rule = () => { ctx.strokeStyle = '#e7dbd0'; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(left, y); ctx.lineTo(right, y); ctx.stroke() }
  try {
    page()
    if (photo) {
      const image = new Image(); image.src = photo; await image.decode()
      const ratio = Math.min(82 / image.width, 94 / image.height)
      ctx!.drawImage(image, right - image.width * ratio, 84, image.width * ratio, image.height * ratio); y = 186
    }
    for (const [sectionIndex, section] of biodataSections(values, t, language).entries()) {
      // Keep standard entries on two A4 pages, retaining continuation pages for long answers.
      if (sectionIndex === 4) page()
      ctx!.font = font(13, 500)
      const heading = wrap(section.title, right - left)
      ensure(heading.length * 19 + 30)
      ctx!.fillStyle = '#fff0f3'; ctx!.fillRect(left, y, right - left, heading.length * 19 + 8);
      ctx!.font = font(13, 500); ctx!.fillStyle = '#711c35'; draw(heading, left + 8, y + 4, 19); y += heading.length * 19 + 8
      rule(); y += 3
      for (const row of section.rows) {
        ctx!.font = font()
        const labels = wrap(row.label, 205), answers = wrap(row.value, right - left - 235)
        const rowHeight = Math.max(labels.length, answers.length) * 15 + 6
        if (rowHeight <= bottom - 114) ensure(rowHeight)
        const count = Math.max(labels.length, answers.length)
        let offset = 0
        while (offset < count) {
          if (bottom - y < 24) page()
          ctx!.font = font()
          const continuedLabel = offset ? wrap(`${row.label} (${t('continued')})`, 205) : labels
          const capacity = Math.max(continuedLabel.length, Math.floor((bottom - y - 10) / 15))
          const take = Math.min(count - offset, capacity)
          const cellHeight = Math.max(continuedLabel.length, take) * 15 + 6
          ctx!.fillStyle = '#f4f5f7'; ctx!.fillRect(left, y, 223, cellHeight)
          ctx!.strokeStyle = '#cbd0d8'; ctx!.lineWidth = .6; ctx!.strokeRect(left, y, right - left, cellHeight)
          ctx!.beginPath(); ctx!.moveTo(left + 223, y); ctx!.lineTo(left + 223, y + cellHeight); ctx!.stroke()
          ctx!.fillStyle = '#71635d'; draw(continuedLabel, left + 6, y + 3)
          ctx!.fillStyle = '#29221f'; draw(answers.slice(offset, offset + take), left + 235, y + 3)
          y += cellHeight
          offset += take
          if (offset < count) page()
        }
      }
      y += 5
    }
    for (const paragraph of ['I declare that the information provided is true and accurate to the best of my knowledge.']) {
      ctx!.font = font(); const lines = wrap(t(paragraph), right - left); ensure(lines.length * 15 + 12)
      ctx!.font = font(); ctx!.fillStyle = '#29221f'; draw(lines, left, y); y += lines.length * 15 + 12
    }
    const pdf = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4', compress: true })
    pdf.setProperties({ title: t('Matrimonial biodata'), creator: 'Apex Bhagya', subject: t('Privately prepared biodata') })
    for (const [index, item] of pages.entries()) {
      item.ctx.fillStyle = '#71635d'; item.ctx.font = font(11)
      item.ctx.fillText(`${t('Matrimonial enquiry')} · ${index + 1} / ${pages.length}`, left, 1070)
      if (index) pdf.addPage()
      pdf.addImage(item.canvas.toDataURL('image/jpeg', 0.94), 'JPEG', 0, 0, pdf.internal.pageSize.getWidth(), pdf.internal.pageSize.getHeight())
    }
    const biodata = pdf.output('blob')
    const blob = kundli ? await (await import('./kundli')).appendKundli(biodata, kundli) : biodata
    if (blob.size > 10 * 1024 * 1024) throw new Error('The combined PDF is too large. Please choose a smaller Kundli file.')
    return { blob, filename: biodataFilename(String(values.fullName ?? '')) }
  } finally { pages.forEach(({ canvas }) => { canvas.width = 0; canvas.height = 0 }) }
}

export async function downloadBiodata(values: BiodataValues, photo: string | null, language: Language, t: Translate, kundli: KundliUpload | null = null) {
  const document = await createBiodataPdf(values, photo, language, t, kundli)
  saveBiodataPdf(document)
}

export function saveBiodataPdf(pdf: { blob: Blob; filename: string }) {
  const url = URL.createObjectURL(pdf.blob)
  const link = document.createElement('a')
  link.href = url; link.download = pdf.filename
  document.body.appendChild(link); link.click(); link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}


