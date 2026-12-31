import { chromium } from 'playwright'
import { mkdir, readFile } from 'node:fs/promises'
import { PDFDocument, PDFName } from 'pdf-lib'

const browser = await chromium.launch({ headless: true })
await mkdir('artifacts/live-form-check', { recursive: true })
try {
  for (const lang of ['en', 'mr']) {
    const context = await browser.newContext({ viewport: { width: 1440, height: 960 }, acceptDownloads: true, reducedMotion: 'reduce' })
    const page = await context.newPage()
    page.setDefaultTimeout(30000)
    const name = lang === 'en' ? 'TEST ONLY English Groom With Sample Images' : '\u091a\u093e\u091a\u0923\u0940 \u0905\u0930\u094d\u091c\u0926\u093e\u0930 TEST ONLY IMAGES'
    try {
      await page.goto('https://apexbhagya.com/enquiry', { waitUntil: 'domcontentloaded' })
      await page.locator(`.language-switcher button[lang="${lang}"]`).first().click()
      await page.locator('#biodata-fullName').fill(name)
      await page.locator('#biodata-applicant').selectOption('Groom')
      await page.locator('#biodata-casteId').click()
      await page.getByRole('option', { name: lang === 'en' ? 'Maratha' : '\u092e\u0930\u093e\u0920\u093e', exact: true }).click()
      await page.locator('#biodata-subCasteId').click()
      await page.getByRole('option', { name: lang === 'en' ? '96 Kuli Maratha' : '\u096f\u096c \u0915\u0941\u0933\u0940 \u092e\u0930\u093e\u0920\u093e', exact: true }).click()
      await page.locator('#biodata-location').fill('TEST ONLY - fictional location')
      await page.locator('#biodata-mobile').fill('9999999999')
      await page.locator('#biodata-email').fill('test@example.com')
      const next = () => page.locator('.biodata-actions button[type="submit"]').click()
      await next()
      await page.locator('#biodata-maritalStatus').selectOption('First Marriage')
      await next()
      await page.locator('#biodata-dob').fill('1995-01-01')
      await page.locator('#biodata-birthPlace').fill('TEST ONLY - fictional birthplace')
      await next()
      await page.locator('#biodata-gotra').fill('TEST ONLY')
      await next()
      await page.locator('#biodata-occupation').selectOption('Other')
      await page.locator('#biodata-occupationDescription').fill('TEST ONLY - fictional occupation')
      await next()
      await page.locator('#biodata-familyInformation').fill('TEST ONLY. Photo: Singhjayreena, CC0, Wikimedia Commons. Kundli: AstrorajRaj121, CC BY-SA 4.0, https://commons.wikimedia.org/wiki/File:Kundali_chart.png')
      await next()
      await page.locator('#biodata-photo').setInputFiles('artifacts/live-form-check/sample-man.jpg')
      await page.locator('.photo-selection .applicant-photo').waitFor()
      await page.locator('#biodata-kundli').setInputFiles('artifacts/live-form-check/sample-kundli.png')
      await page.locator('.kundli-preview img').waitFor()
      const d = new Date(); const date = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`
      await page.locator('#biodata-declarationDate').fill(date)
      await page.locator('#biodata-formFilledBy').fill(name)
      await page.locator('#biodata-relationship').selectOption('Self')
      await page.locator('input[name="declaration"]').check()
      await next()
      await page.locator('.biodata-preview').waitFor()
      await page.screenshot({ path: `artifacts/live-form-check/${lang}-review-images.png`, fullPage: true })
      await page.locator('input[name="sharingConsent"]').check()
      const responsePromise = page.waitForResponse(response => response.url().includes('/api/enquiry') && response.request().method() === 'POST', { timeout: 60000 })
      const downloadPromise = page.waitForEvent('download', { timeout: 60000 })
      await page.locator('.biodata-preview button.button-primary').click()
      const response = await responsePromise
      const body = await response.json()
      console.log(JSON.stringify({ language: lang, status: response.status(), response: body }))
      if (!response.ok() || body.accepted !== true) throw new Error('Enquiry was not accepted')
      const download = await downloadPromise
      await download.saveAs(`artifacts/live-form-check/${lang}-images-test-biodata.pdf`)
      const bytes = await readFile(`artifacts/live-form-check/${lang}-images-test-biodata.pdf`)
      const doc = await PDFDocument.load(bytes)
      const pages = doc.getPageCount()
      const images = doc.context.enumerateIndirectObjects().filter(([, object]) => object.dict?.get(PDFName.of('Subtype')) === PDFName.of('Image')).length
      if (pages < 3 || images < 2) throw new Error(`Expected biodata and Kundli with images; pages=${pages}, images=${images}`)
      console.log(JSON.stringify({ language: lang, pages, embeddedImages: images }))
      await page.waitForURL('**/thank-you', { timeout: 30000 })
      console.log(JSON.stringify({ language: lang, thankYou: true, filename: download.suggestedFilename() }))
    } catch (error) {
      console.error(JSON.stringify({ language: lang, error: String(error), url: page.url() }))
      await page.screenshot({ path: `artifacts/live-form-check/${lang}-images-failure.png`, fullPage: true }).catch(() => {})
      process.exitCode = 1
    } finally { await context.close() }
  }
} finally { await browser.close() }
