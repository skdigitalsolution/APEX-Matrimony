export type KundliUpload = {
  id: string
  name: string
  kind: 'pdf' | 'image'
  bytes: Uint8Array<ArrayBuffer>
  preview: string | null
  pageCount: number
}

export const kundliAccept = '.pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp'
export const kundliErrors = {
  type: 'Choose a PDF, JPG, JPEG, PNG or WebP Kundli file.',
  size: 'Choose a non-empty Kundli file no larger than 5 MB.',
  invalid: 'This Kundli file could not be read. Choose a valid, unprotected PDF or image.',
  pages: 'Please upload a single-page Kundli PDF.',
}

export async function prepareKundli(file: File): Promise<KundliUpload> {
  const extension = file.name.split('.').at(-1)?.toLowerCase()
  const types: Record<string, string> = { pdf: 'application/pdf', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp' }
  const type = types[extension ?? '']
  if (!type || (file.type && file.type !== type)) throw new Error(kundliErrors.type)
  if (!file.size || file.size > 5 * 1024 * 1024) throw new Error(kundliErrors.size)
  try {
    const bytes = new Uint8Array(await file.arrayBuffer())
    const text = (start: number, end: number) => String.fromCharCode(...bytes.subarray(start, end))
    if (type === 'application/pdf') {
      if (text(0, 5) !== '%PDF-' || !text(Math.max(0, bytes.length - 1024), bytes.length).includes('%%EOF')) throw new Error('Invalid PDF')
      const { PDFDocument, PDFName } = await import('pdf-lib')
      // Encrypted documents are rejected; no passwords or permission overrides are used.
      const source = await PDFDocument.load(bytes, { throwOnInvalidObject: true, updateMetadata: false })
      if (!source.getPageCount()) throw new Error('Empty PDF')
      if (source.getPageCount() !== 1) throw new Error(kundliErrors.pages)
      source.getForm().flatten({ updateFieldAppearances: false })
      const clean = await PDFDocument.create()
      for (const page of await clean.copyPages(source, source.getPageIndices())) {
        const { width, height } = page.getSize()
        if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) throw new Error('Invalid page')
        page.node.delete(PDFName.of('Annots'))
        page.node.delete(PDFName.of('AA'))
        clean.addPage(page)
      }
      return { id: crypto.randomUUID(), name: file.name, kind: 'pdf', bytes: Uint8Array.from(await clean.save()), preview: null, pageCount: clean.getPageCount() }
    }
    const matches = type === 'image/jpeg' ? bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff
      : type === 'image/png' ? [137, 80, 78, 71, 13, 10, 26, 10].every((byte, index) => bytes[index] === byte)
        : text(0, 4) === 'RIFF' && text(8, 12) === 'WEBP'
    if (!matches) throw new Error('Invalid image')
    const url = URL.createObjectURL(file)
    try {
      const image = new Image()
      image.src = url
      await image.decode()
      if (!image.naturalWidth || !image.naturalHeight || image.naturalWidth * image.naturalHeight > 36000000) throw new Error('Invalid image dimensions')
      const ratio = Math.min(1, 3000 / Math.max(image.naturalWidth, image.naturalHeight))
      const canvas = document.createElement('canvas')
      try {
        canvas.width = Math.max(1, Math.round(image.naturalWidth * ratio)); canvas.height = Math.max(1, Math.round(image.naturalHeight * ratio))
        const context = canvas.getContext('2d')
        if (!context) throw new Error('Canvas unavailable')
        context.fillStyle = '#fff'; context.fillRect(0, 0, canvas.width, canvas.height)
        context.drawImage(image, 0, 0, canvas.width, canvas.height)
        const preview = canvas.toDataURL('image/jpeg', 0.94)
        const data = Uint8Array.from(atob(preview.split(',')[1]), character => character.charCodeAt(0))
        return { id: crypto.randomUUID(), name: file.name, kind: 'image', bytes: data, preview, pageCount: 1 }
      } finally { canvas.width = 0; canvas.height = 0 }
    } finally { URL.revokeObjectURL(url) }
  } catch (error) {
    if (error instanceof Error && error.message === kundliErrors.pages) throw error
    throw new Error(kundliErrors.invalid, { cause: error })
  }
}

export async function appendKundli(biodata: Blob, kundli: KundliUpload): Promise<Blob> {
  const { PDFDocument, PageSizes } = await import('pdf-lib')
  const result = await PDFDocument.load(await biodata.arrayBuffer())
  if (kundli.kind === 'pdf') {
    const source = await PDFDocument.load(kundli.bytes, { throwOnInvalidObject: true })
    for (const page of await result.copyPages(source, source.getPageIndices())) result.addPage(page)
  } else {
    const image = await result.embedJpg(kundli.bytes)
    const page = result.addPage(PageSizes.A4)
    const { width, height } = page.getSize()
    const scaled = image.scaleToFit(width - 48, height - 48)
    page.drawImage(image, { x: (width - scaled.width) / 2, y: (height - scaled.height) / 2, ...scaled })
  }
  return new Blob([Uint8Array.from(await result.save()).buffer], { type: 'application/pdf' })
}
