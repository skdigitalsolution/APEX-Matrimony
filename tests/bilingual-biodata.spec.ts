import { test, expect, type Page } from '@playwright/test'
import { readFileSync, writeFileSync } from 'node:fs'
import sharp from 'sharp'
import { adultDate, biodataSchema, biodataDefaults, biodataSections, today } from '../src/data/biodata'
import { en } from '../src/i18n/en'
import { mr } from '../src/i18n/mr'

test.use({ storageState: { cookies: [], origins: [] } })
const next = (page: Page) => page.locator('.biodata-actions button[type="submit"]').click()
async function language(page: Page, value: 'en' | 'mr') { await page.getByRole('button', { name: value === 'en' ? 'English' : 'मराठी', exact: true }).click() }
const localized = (key: string, lang: 'en' | 'mr') => lang === 'mr' ? mr[key] ?? key : key

for (const lang of ['en', 'mr'] as const) for (const width of [360, 390, 768, 1024, 1440, 1920]) {
  test(`${lang} public routes and Marathi typography at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 960 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    await language(page, lang)
    const errors: string[] = []
    page.on('pageerror', error => errors.push(error.message))
    for (const [path, heading] of [['/', 'Where Beautiful Journeys Begin'], ['/about', 'About Us'], ['/services', 'Bhagya Services'], ['/how-it-works', 'How It Works'], ['/contact', 'Contact Us'], ['/enquiry', 'Matrimonial enquiry'], ['/does-not-exist', '404 — Page not found']]) {
      await page.goto(path)
      await expect(page.locator('html')).toHaveAttribute('lang', lang)
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(localized(heading, lang))
      await expect(page).toHaveTitle(new RegExp(lang === 'mr' ? 'एपेक्स|४०४' : 'Apex|404'))
      await page.evaluate(() => document.fonts.ready)
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
      await expect(page.locator('a[href^="https://wa.me/"], .floating-whatsapp')).toHaveCount(0)
      if (lang === 'mr') expect(await page.getByRole('heading', { level: 1 }).evaluate(element => getComputedStyle(element).fontFamily)).toContain('Noto Sans Devanagari')
    }
    expect(errors).toEqual([])
    expect(await page.evaluate(() => Object.keys(localStorage))).toEqual(['apex-language'])
  })
}

test('Marathi is the fresh default, language persists and form values survive a switch', async ({ page }) => {
  await page.goto('/enquiry')
  await expect(page.locator('html')).toHaveAttribute('lang', 'mr')
  await page.locator('#biodata-fullName').fill('TEST FIXTURE — not a real person')
  await language(page, 'en')
  await expect(page.getByLabel('Full Name', { exact: false })).toHaveValue('TEST FIXTURE — not a real person')
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page.getByLabel('Full Name', { exact: false })).toHaveValue('')
  await language(page, 'mr')
  await page.goto('/about')
  await expect(page.locator('html')).toHaveAttribute('lang', 'mr')
  expect(await page.evaluate(() => Object.fromEntries(Object.entries(localStorage)))).toEqual({ 'apex-language': 'mr' })
})

for (const lang of ['en', 'mr'] as const) for (const width of [390, 1440]) {
  test(`${lang} complete seven-step biodata at ${width}px with local photo and PDF`, async ({ page }) => {
    test.setTimeout(90000)
    await page.setViewportSize({ width, height: 960 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    const browserErrors: string[] = []
    page.on('pageerror', error => browserErrors.push(error.message))
    page.on('console', message => { if (message.type() === 'error') browserErrors.push(message.text()) })
    const external: string[] = []
    page.on('request', request => { if (!request.url().startsWith('http://127.0.0.1:5173') && !request.url().startsWith('data:') && !request.url().startsWith('blob:')) external.push(request.url()) })
    await page.goto('/enquiry'); await language(page, lang)
    const name = lang === 'mr' ? 'नमुना अर्जदार (केवळ चाचणी)' : 'TEST APPLICANT (fictional fixture only)'
    const snapshot = async (step: number) => {
      await page.locator('.biodata-step-heading h2').focus()
      await page.evaluate(() => document.fonts.ready)
      await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }))
      await page.screenshot({ path: `artifacts/revised-phase08-step-${step}-${lang}-${width}.png`, fullPage: true })
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    }
    await next(page)
    await expect(page.locator('#biodata-fullName')).toBeFocused()
    await expect(page.locator('[role="alert"]').first()).toBeVisible()
    await page.locator('#biodata-fullName').fill(name)
    await page.locator('#biodata-applicant').selectOption('Groom')
    await page.locator('#biodata-location').fill('Fictional test location')
    await page.locator('#biodata-mobile').fill('9876543210')
    await snapshot(1); await next(page)
    await page.locator('#biodata-maritalStatus').selectOption('Divorced')
    await page.locator('#biodata-children').selectOption('Yes')
    await page.locator('#biodata-childrenCount').fill('2')
    await page.locator('#biodata-custody').fill('Test-only optional text; no real family information.')
    await snapshot(2); await next(page)
    await page.locator('#biodata-dob').fill('2020-01-01'); await next(page)
    await expect(page.getByText(localized('Applicants must be adults aged 18 or over. Enter a valid date of birth.', lang), { exact: true })).toBeVisible()
    await page.locator('#biodata-dob').fill('1995-01-02')
    await page.getByLabel(localized('Birth Time Unknown', lang), { exact: true }).check()
    await expect(page.locator('#biodata-birthTime')).toHaveCount(0)
    await snapshot(3); await next(page)
    await page.locator('#biodata-zodiac').selectOption('Unknown')
    await page.locator('#biodata-nakshatra').selectOption('Not applicable')
    await snapshot(4); await next(page)
    await page.locator('#biodata-occupation').selectOption('Business')
    await page.locator('#biodata-businessNature').fill('Fictional business fixture')
    await page.locator('#biodata-occupation').selectOption('Employment')
    await expect(page.locator('#biodata-businessNature')).toHaveCount(0)
    await page.locator('#biodata-employmentNature').fill('Fictional employment fixture')
    await page.locator('#biodata-designation').fill('Test role')
    await page.locator('#biodata-residence').selectOption('Other')
    await snapshot(5); await next(page)
    await page.locator('#biodata-familyBackground').fill('TEST DATA ONLY. This is a fictional layout sample, not a real applicant.')
    await page.locator('#biodata-expectations').fill('TEST DATA ONLY. No real partner preferences are recorded.')
    await snapshot(6); await next(page)
    const photo = page.locator('#biodata-photo')
    await photo.setInputFiles({ name: 'invalid.svg', mimeType: 'image/svg+xml', buffer: Buffer.from('<svg/>') })
    await expect(page.getByText(localized('Choose a JPEG, PNG or WebP image.', lang))).toBeVisible()
    await photo.setInputFiles({ name: 'oversized.png', mimeType: 'image/png', buffer: Buffer.alloc(3 * 1024 * 1024 + 1) })
    await expect(page.getByText(localized('Choose an image smaller than 3 MB.', lang))).toBeVisible()
    const png = await sharp({ create: { width: 300, height: 400, channels: 3, background: '#711c35' } }).png().toBuffer()
    await photo.setInputFiles({ name: 'geometric-test-fixture.png', mimeType: 'image/png', buffer: png })
    await expect(page.locator('.applicant-photo')).toHaveAttribute('src', /^data:image\/jpeg/)
    await page.getByRole('button', { name: localized('Remove photograph', lang), exact: true }).click()
    await expect(page.locator('.applicant-photo')).toHaveCount(0)
    await photo.setInputFiles({ name: 'geometric-test-fixture.png', mimeType: 'image/png', buffer: png })
    await page.locator('#biodata-declarationDate').fill(today())
    await page.locator('#biodata-formFilledBy').fill(name)
    await page.locator('#biodata-relationship').selectOption('Father')
    await page.locator('input[name="declaration"]').check()
    await snapshot(7)
    // Switching while the photo and all previous steps are populated preserves everything.
    await language(page, lang === 'en' ? 'mr' : 'en'); await language(page, lang)
    await expect(page.locator('#biodata-formFilledBy')).toHaveValue(name)
    await expect(page.locator('.applicant-photo')).toBeVisible()
    await page.locator('#biodata-formFilledBy').fill('   ')
    await page.locator('#biodata-relationship').selectOption('Father')
    await next(page)
    await expect(page.locator('#biodata-formFilledBy')).toBeFocused()
    await expect(page.locator('#biodata-formFilledBy')).toHaveAttribute('aria-invalid', 'true')
    await expect(page.locator('.biodata-validation-summary')).toContainText(localized('This field is required.', lang))
    await page.screenshot({path: `artifacts/review-validation-${lang}-${width}.png`})
    await page.locator('#biodata-formFilledBy').fill('  ' + name.toLowerCase().replaceAll(' ', '   ').normalize('NFD') + '  ')
    await page.locator('#biodata-relationship').selectOption('Father')
    await page.locator('input[name="declaration"]').uncheck()
    await next(page)
    await expect(page.locator('input[name="declaration"]')).toBeFocused()
    await expect(page.locator('.biodata-preview')).toHaveCount(0)
    await page.locator('input[name="declaration"]').check()
    const submit = page.locator('.biodata-actions button[type="submit"]')
    await expect(submit).toBeEnabled()
    expect(await submit.evaluate(el => getComputedStyle(el).pointerEvents)).not.toBe('none')
    await next(page)
    await expect(page.getByRole('heading', { name: localized('Complete biodata preview', lang), exact: true })).toBeVisible()
    await page.screenshot({path: `artifacts/review-success-${lang}-${width}.png`,fullPage:true})
    expect(browserErrors).toEqual([])
    await expect(page.locator('.biodata-preview')).toContainText(name)
    await expect(page.locator('.biodata-preview')).not.toContainText('Fictional business fixture')
    await expect(page.getByRole('button', { name: localized('Submit', lang), exact: true })).toBeDisabled()
    if (width === 1440) {
      await page.locator('input[name="sharingConsent"]').check()
      await page.route('**/api/enquiry', route => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ accepted: true }) }));
      const downloadPromise = page.waitForEvent('download')
      await page.getByRole('button', { name: localized('Submit', lang), exact: true }).click()
      const download = await downloadPromise
      const path = `artifacts/apex-biodata-test-only-${lang}.pdf`
      await download.saveAs(path)
      const pdf = readFileSync(path)
      expect(pdf.subarray(0, 5).toString()).toBe('%PDF-')
      expect(pdf.length).toBeGreaterThan(20000)
      expect(pdf.toString('latin1').match(/\/Type \/Page\b/g)).toHaveLength(2)
      // The locally rendered JPEGs embedded in the PDF also permit visual verification of Devanagari shaping.
      const start = pdf.indexOf(Buffer.from([0xff, 0xd8, 0xff]))
      if (start >= 0) { const end = pdf.indexOf(Buffer.from([0xff, 0xd9]), start); if (end >= 0) writeFileSync(`artifacts/apex-biodata-test-only-${lang}-page1.jpg`, pdf.subarray(start, end + 2)) }
    }
    expect(external).toEqual([])
    expect(await page.evaluate(() => Object.keys(localStorage))).toEqual(['apex-language'])
    await page.getByRole('button', { name: localized('Reset form', lang), exact: true }).click()
    await page.getByRole('button', { name: localized('Keep editing', lang), exact: true }).click()
    await expect(page.locator('.biodata-preview')).toContainText(name)
    await page.getByRole('button', { name: localized('Reset form', lang), exact: true }).click()
    await page.getByRole('button', { name: localized('Clear all information', lang), exact: true }).click()
    await expect(page.locator('#biodata-fullName')).toHaveValue('')
    await expect(page.locator('.applicant-photo')).toHaveCount(0)
  })
}

test('schema rejects underage and invalid dates; hidden sensitive values stay out of preview', () => {
  expect(adultDate('2020-01-01')).toBe(false)
  expect(adultDate('2000-02-30')).toBe(false)
  expect(adultDate('1995-01-01')).toBe(true)
  const values = { ...biodataDefaults, fullName: 'TEST FIXTURE', applicant: 'Bride', casteId: 'maratha', subCasteId: '96-kuli-maratha', location: 'Fictional', mobile: '9876543210', maritalStatus: 'First Marriage', dob: '1995-01-01', occupation: 'Other', declaration: true, declarationDate: today(), formFilledBy: 'TEST FIXTURE', relationship: 'Father', divorceInformation: 'Never export hidden optional values', deathCause: 'Never export this hidden value' }
  expect(biodataSchema.safeParse(values).success).toBe(true)
  const preview = JSON.stringify(biodataSections(values, v => v))
  expect(preview).not.toContain('Never export')
  expect(biodataSchema.safeParse({ ...values, declaration: false }).success).toBe(false)
  expect(biodataSchema.safeParse({ ...values, formFilledBy: 'someone else' }).success).toBe(true)
  expect(biodataSchema.safeParse({ ...values, formFilledBy: '   ' }).success).toBe(false)
  expect(biodataSchema.safeParse({ ...values, relationship: '' }).success).toBe(false)
  expect(biodataSchema.safeParse({ ...values, relationship: 'Unavailable' }).success).toBe(false)
  expect(biodataSchema.safeParse({ ...values, relationship: 'Other', relationshipOther: '   ' }).success).toBe(false)
  const custom = { ...values, relationship: 'Other', relationshipOther: 'Family friend' }
  expect(biodataSchema.safeParse(custom).success).toBe(true)
  expect(biodataSections(custom, v => v).at(-1)?.rows).toContainEqual({ label: 'Relationship', value: 'Family friend' })
  expect(JSON.stringify(biodataSections({ ...custom, relationship: 'Father' }, v => v))).not.toContain('Family friend')
  expect(Object.keys(en).sort()).toEqual(Object.keys(mr).sort())
})

test('widowed, divorced and first-marriage fields follow the selected status', async ({ page }) => {
  await page.goto('/enquiry'); await language(page, 'en')
  for (const [field, value] of Object.entries({ fullName: 'TEST FIXTURE ONLY', location: 'Fictional', mobile: '9876543210' })) await page.locator(`#biodata-${field}`).fill(value)
  await page.locator('#biodata-applicant').selectOption('Bride')
  await page.locator('#biodata-casteId').click(); await page.getByRole('option', { name: 'Maratha', exact: true }).click()
  await page.locator('#biodata-subCasteId').click(); await page.getByRole('option', { name: '96 Kuli Maratha', exact: true }).click()
  await next(page)
  await page.locator('#biodata-maritalStatus').selectOption('Widowed')
  await expect(page.locator('#biodata-deathYear, #biodata-deathCause')).toHaveCount(2)
  await expect(page.locator('#biodata-divorceInformation')).toHaveCount(0)
  await page.locator('#biodata-children').selectOption('No')
  await expect(page.locator('#biodata-childrenCount')).toHaveCount(0)
  await page.locator('#biodata-children').selectOption('Yes')
  await expect(page.locator('#biodata-custody')).toBeVisible()
  await page.locator('#biodata-maritalStatus').selectOption('Divorced')
  await expect(page.locator('#biodata-divorceInformation')).toBeVisible()
  await expect(page.locator('#biodata-deathYear')).toHaveCount(0)
  await page.locator('#biodata-maritalStatus').selectOption('First Marriage')
  await expect(page.locator('#biodata-children, #biodata-custody, #biodata-divorceInformation')).toHaveCount(0)
})

test('biodata WhatsApp uses consent and a generic message with no applicant data', async ({ page, context }) => {
  await page.route('**/src/config/client.ts*', async route => {
    const response = await route.fetch()
    await route.fulfill({ response, body: (await response.text()).replace(/whatsapp:\s*null/, 'whatsapp: "12025550147"') })
  })
  await context.route('https://wa.me/**', route => route.fulfill({ contentType: 'text/html', body: '<title>Intercepted WhatsApp fixture</title>' }))
  await page.goto('/enquiry'); await language(page, 'en')
  for (const [field, value] of Object.entries({ fullName: 'TEST FIXTURE PRIVATE', location: 'Fictional private town', mobile: '9876543210' })) await page.locator(`#biodata-${field}`).fill(value)
  await page.locator('#biodata-applicant').selectOption('Groom'); await next(page)
  await page.locator('#biodata-maritalStatus').selectOption('First Marriage'); await next(page)
  await page.locator('#biodata-dob').fill('1995-01-01'); await next(page); await next(page)
  await page.locator('#biodata-occupation').selectOption('Other'); await next(page); await next(page)
  await page.locator('#biodata-declarationDate').fill(today())
  await page.locator('#biodata-formFilledBy').fill('TEST FIXTURE PRIVATE')
  await page.locator('#biodata-relationship').selectOption('Father')
  await page.locator('input[name="declaration"]').check(); await next(page)
  await expect(page.getByRole('button', { name: 'Consent required for WhatsApp' })).toBeDisabled()
  await page.locator('input[name="sharingConsent"]').check()
  const handoff = page.getByRole('link', { name: 'Contact on WhatsApp', exact: false })
  const destination = (await handoff.getAttribute('href'))!
  const message = new URL(destination).searchParams.get('text')!
  expect(message).toContain('attach my biodata PDF manually')
  expect(message).not.toMatch(/TEST FIXTURE PRIVATE|9876543210|1995|Fictional private town/)
  expect(message.length).toBeLessThan(200)
  const popupPromise = context.waitForEvent('page')
  await handoff.click(); const popup = await popupPromise
  await expect(popup).toHaveTitle('Intercepted WhatsApp fixture'); await popup.close()
})

test('long PDF answers paginate within the page bounds', async ({ page }) => {
  await page.goto('/enquiry'); await language(page, 'en')
  const download = page.waitForEvent('download')
  await page.evaluate(async () => {
    const pdfModule = '/src/utils/biodataPdf.ts'
    const dataModule = '/src/data/biodata.ts'
    const { downloadBiodata } = await import(pdfModule)
    const { biodataDefaults } = await import(dataModule)
    const original = CanvasRenderingContext2D.prototype.fillText
    CanvasRenderingContext2D.prototype.fillText = function (text, x, y, maxWidth) {
      if (y > 1070) throw Error('PDF text exceeded the page bounds')
      if (maxWidth === undefined) return original.call(this, text, x, y)
      return original.call(this, text, x, y, maxWidth)
    }
    try {
      await downloadBiodata({ ...biodataDefaults, fullName: 'LONG TEXT TEST FIXTURE ONLY', familyBackground: 'W'.repeat(1200), expectations: 'W'.repeat(1200) }, null, 'en', (value: string) => value)
    } finally { CanvasRenderingContext2D.prototype.fillText = original }
  })
  await (await download).saveAs('artifacts/apex-biodata-long-text-test-only.pdf')
})

