import { test, expect, type Page } from '@playwright/test'
import { PDFDocument, degrees } from 'pdf-lib'
import sharp from 'sharp'
import { today } from '../src/data/biodata'
import { mr } from '../src/i18n/mr'

const t = (key: string, language: 'en' | 'mr') => language === 'mr' ? mr[key] ?? key : key
const next = (page: Page) => page.locator('.biodata-actions button[type="submit"]').click()
async function finalStep(page: Page, language: 'en' | 'mr') {
  await page.goto('/enquiry')
  await page.getByRole('button', { name: language === 'en' ? 'English' : 'मराठी', exact: true }).click()
  for (const [name, value] of Object.entries({ fullName: 'Applicant Fixture', location: 'Pune', mobile: '9876543210' })) await page.locator(`#biodata-${name}`).fill(value)
  await page.locator('#biodata-applicant').selectOption('Bride')
  await page.locator('#biodata-casteId').click()
  await page.getByRole('option', { name: language === 'en' ? 'Maratha' : 'मराठा', exact: true }).click()
  await page.locator('#biodata-subCasteId').click()
  await page.getByRole('option', { name: language === 'en' ? '96 Kuli Maratha' : '९६ कुळी मराठा', exact: true }).click()
  await next(page)
  await page.locator('#biodata-maritalStatus').selectOption('First Marriage'); await next(page)
  await page.locator('#biodata-dob').fill('1995-01-01'); await next(page); await next(page)
  await page.locator('#biodata-occupation').selectOption('Other'); await next(page); await next(page)
  await page.locator('#biodata-declarationDate').fill(today())
  await page.locator('#biodata-formFilledBy').fill('Filler Fixture')
  await page.locator('#biodata-relationship').selectOption('Father')
  await page.locator('input[name="declaration"]').check()
}

async function pdfFixture(multi = false) {
  const document = await PDFDocument.create()
  document.addPage([400, 600]).drawText('KUNDLI FIXTURE PAGE ONE')
  document.getPage(0).setRotation(degrees(90))
  if (multi) document.addPage([600, 400]).drawText('KUNDLI FIXTURE PAGE TWO')
  document.addJavaScript('test-only', 'void 0;')
  return Buffer.from(await document.save())
}

for (const language of ['en', 'mr'] as const) for (const kind of ['pdf', 'image'] as const) {
  test(`Kundli ${kind} validation, preview, combined PDF and submission ${language}`, async ({ page }) => {
    await page.setViewportSize({ width: kind === 'image' ? 390 : 1440, height: 960 })
    const requests: Record<string, string>[] = []
    await page.route('**/api/enquiry', async route => {
      requests.push(route.request().postDataJSON())
      await route.fulfill({ status: 200, contentType: 'application/json', body: '{"accepted":true}' })
    })
    await finalStep(page, language)
    const field = page.locator('#biodata-kundli')
    await expect(page.locator('label[for="biodata-kundli"]')).toContainText(t('Upload Kundli / Horoscope', language))
    await expect(field).not.toHaveAttribute('required')
    const before = await page.locator('.photo-selection').evaluateAll(nodes => nodes.map(node => node.querySelector('label')?.htmlFor))
    expect(before).toEqual(['biodata-photo', 'biodata-kundli'])
    await field.setInputFiles({ name: 'invalid.svg', mimeType: 'image/svg+xml', buffer: Buffer.from('<svg/>') })
    await expect(page.locator('#kundli-error')).toHaveText(t('Choose a PDF, JPG, JPEG, PNG or WebP Kundli file.', language))
    await field.setInputFiles({ name: 'large.pdf', mimeType: 'application/pdf', buffer: Buffer.alloc(5 * 1024 * 1024 + 1) })
    await expect(page.locator('#kundli-error')).toHaveText(t('Choose a non-empty Kundli file no larger than 5 MB.', language))
    for (const [name, mimeType, buffer] of [
      ['empty.pdf', 'application/pdf', Buffer.alloc(0)],
      ['broken.pdf', 'application/pdf', Buffer.from('%PDF-1.7\ncorrupted\n%%EOF')],
      ['broken.png', 'image/png', Buffer.from('broken')],
    ] as const) {
      await field.setInputFiles({ name, mimeType, buffer })
      await expect(page.locator('#kundli-error')).not.toBeEmpty()
      await expect(page.locator('.kundli-preview')).toHaveCount(0)
    }
    const image = await sharp({ create: { width: 500, height: 700, channels: 3, background: '#e8c87a' } }).png().toBuffer()
    await page.locator('#biodata-photo').setInputFiles({ name: 'photo.png', mimeType: 'image/png', buffer: image })
    const kundliPdf = await pdfFixture()
    await field.setInputFiles({ name: 'multiple.pdf', mimeType: 'application/pdf', buffer: await pdfFixture(true) })
    await expect(page.locator('#kundli-error')).toHaveText(t('Please upload a single-page Kundli PDF.', language))
    await expect(page.locator('.kundli-preview')).toHaveCount(0)
    await field.setInputFiles({ name: 'kundli.pdf', mimeType: 'application/pdf', buffer: kundliPdf })
    await expect(page.locator('.kundli-filename')).toHaveText('kundli.pdf')
    await expect(page.locator('.kundli-preview img')).toHaveCount(0)
    await expect(page.locator('#kundli-error')).toBeEmpty()
    await page.getByRole('button', { name: t('Remove Kundli', language), exact: true }).click()
    await expect(page.locator('.kundli-preview')).toHaveCount(0)
    await field.setInputFiles({ name: 'kundli.png', mimeType: 'image/png', buffer: image })
    await expect(page.locator('.kundli-preview img')).toBeVisible()
    // Failed replacement preserves the previously accepted file.
    await field.setInputFiles({ name: 'broken.pdf', mimeType: 'application/pdf', buffer: Buffer.from('invalid') })
    await expect(page.locator('#kundli-error')).not.toBeEmpty()
    await expect(page.locator('.kundli-filename')).toHaveText('kundli.png')
    if (kind === 'pdf') {
      await field.setInputFiles({ name: 'final-kundli.pdf', mimeType: 'application/pdf', buffer: kundliPdf })
      await expect(page.locator('.kundli-filename')).toHaveText('final-kundli.pdf')
    } else {
      for (const format of ['jpg', 'jpeg', 'webp'] as const) {
        const buffer = await sharp(image)[format === 'webp' ? 'webp' : 'jpeg']().toBuffer()
        await field.setInputFiles({ name: `kundli.${format}`, mimeType: format === 'webp' ? 'image/webp' : 'image/jpeg', buffer })
        await expect(page.locator('.kundli-filename')).toHaveText(`kundli.${format}`)
        await expect(page.locator('.kundli-preview img')).toBeVisible()
      }
    }
    await page.screenshot({ path: test.info().outputPath(`kundli-${language}-${kind}.png`), fullPage: true })
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    await next(page)
    await expect(page.locator('.kundli-review')).toBeVisible()
    const submit = page.getByRole('button', { name: t('Submit', language), exact: true })
    await expect(submit).toBeDisabled(); expect(requests).toHaveLength(0)
    await page.locator('input[name="sharingConsent"]').check()
    const downloadEvent = page.waitForEvent('download')
    await submit.click()
    const download = await downloadEvent
    expect(download.suggestedFilename()).toBe('Applicant Fixture_Matrimonial_Enquiry.pdf')
    expect(requests).toHaveLength(1)
    const attached = Buffer.from(requests[0].pdf, 'base64')
    const merged = await PDFDocument.load(attached)
    expect(merged.getPageCount()).toBe(3)
    expect(merged.getPages().slice(0, 2).map(page => page.getSize())).toEqual([{ width: 595.28, height: 841.89 }, { width: 595.28, height: 841.89 }])
    if (kind === 'pdf') {
      expect(merged.getPages().slice(2).map(page => page.getSize())).toEqual([{ width: 400, height: 600 }])
      expect(merged.getPage(2).getRotation().angle).toBe(90)
      expect(Buffer.from(attached).toString('latin1')).not.toContain('JavaScript')
    }
    expect(requests[0].formFilledBy).toBe('Filler Fixture')
    expect(requests[0].applicantName).toBe('Applicant Fixture')
    await expect(page.getByRole('status')).toBeVisible()
    await expect(submit).toBeDisabled()
    // Removing a previously submitted Kundli starts a new, ordinary two-page enquiry.
    await page.locator('.biodata-actions button').first().click()
    await page.getByRole('button', { name: t('Remove Kundli', language), exact: true }).click()
    await expect(page.locator('.kundli-preview')).toHaveCount(0)
    await next(page)
    await expect(submit).toBeEnabled()
    const plainDownload = page.waitForEvent('download')
    await submit.click(); await plainDownload
    expect(requests).toHaveLength(2)
    expect((await PDFDocument.load(Buffer.from(requests[1].pdf, 'base64'))).getPageCount()).toBe(2)
    await page.getByRole('button', { name: t('Reset form', language), exact: true }).click()
    await page.getByRole('button', { name: t('Clear all information', language), exact: true }).click()
    await expect(page.locator('#biodata-fullName')).toHaveValue('')
    expect(await page.evaluate(() => Object.keys(localStorage))).toEqual(['apex-language'])
  })
}
