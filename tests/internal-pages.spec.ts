import { test, expect, type Page } from '@playwright/test'
import { pageContent } from '../src/data/pages'
import { enquiryWhatsappUrl, validateEnquiry, whatsappUrl, verifiedMapUrl, type EnquiryValues } from '../src/utils/enquiry'

const routes = [
  { path: '/about', key: 'about', title: 'About Us' },
  { path: '/services', key: 'services', title: 'Matrimony Services' },
  { path: '/how-it-works', key: 'howItWorks', title: 'How It Works' },
  { path: '/contact', key: 'contact', title: 'Contact Us' },
] as const

for (const width of [360, 390, 768, 1024, 1440, 1920]) {
  for (const route of routes) {
    test(`${route.key} at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 960 })
      await page.emulateMedia({ reducedMotion: 'reduce' })
      const errors: string[] = []
      page.on('pageerror', error => errors.push(error.message))
      page.on('response', response => { if (response.status() >= 400) errors.push(response.url()) })
      await page.goto(route.path)
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(route.title)
      await expect(page).toHaveTitle(pageContent[route.key].meta.title)
      await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', pageContent[route.key].meta.description)
      await page.evaluate(() => document.fonts.ready)
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
      expect((await page.locator('.inner-hero').boundingBox())!.height).toBeLessThan(width < 768 ? 400 : 360)
      await expect(page.getByRole('navigation', { name: 'Breadcrumb' })).toBeVisible()
      if (route.path === '/services') await expect(page.getByRole('navigation', { name: 'Breadcrumb' }).locator('[aria-current="page"]')).toHaveCSS('color', 'rgb(242, 232, 219)')
      await expect(page.locator('main')).not.toContainText('Page content will be added')
      await expect(page.locator('main iframe')).toHaveCount(0)
      await expect(page.locator('main a[href^="tel:"]')).toHaveCount(0)
      if (route.path === '/contact') {
        const submit = page.getByRole('button', { name: 'WhatsApp unavailable' })
        await expect(submit).toBeDisabled()
        await expect(page.getByLabel('Full Name', { exact: false })).toBeVisible()
        expect((await submit.boundingBox())!.height).toBeGreaterThanOrEqual(44)
      } else {
        const cta = page.locator('.inner-page-cta a')
        await expect(cta).toHaveAttribute('href', route.key === 'howItWorks' ? '/enquiry?context=consultation' : route.key === 'about' ? '/contact' : '/enquiry')
        expect((await cta.boundingBox())!.height).toBeGreaterThanOrEqual(44)
      }
      if (width === 390 || width === 1440) {
        await page.locator('main img[loading="lazy"]').evaluateAll(images => images.forEach(image => image.setAttribute('loading', 'eager')))
        await page.evaluate(() => Promise.all(Array.from(document.images).map(image => image.decode())))
        await page.screenshot({ path: `artifacts/${route.key}-${width}.png`, fullPage: true })
      }
      if (width < 1024) {
        await page.getByRole('button', { name: 'Open navigation' }).click()
        const nav = page.getByRole('navigation', { name: 'Mobile navigation' })
        await expect(nav.locator('a[aria-current="page"]')).toHaveAttribute('href', route.path)
        expect(await page.evaluate(() => document.body.style.overflow)).toBe('hidden')
        await page.keyboard.press('Escape')
        expect(await page.evaluate(() => document.body.style.overflow)).not.toBe('hidden')
      } else await expect(page.getByRole('navigation', { name: 'Main navigation', exact: true }).locator('a[aria-current="page"]')).toHaveAttribute('href', route.path)
      expect(errors).toEqual([])
    })
  }
}

const validValues: EnquiryValues = { fullName: 'Browser Test', mobile: '+91 9876543210', email: '', message: 'An enquiry with & and + and Marathi: नमस्कार', consent: true }

test('enquiry validation, encoding and unconfigured destinations', () => {
  expect(validateEnquiry(validValues)).toEqual({})
  expect(validateEnquiry({ ...validValues, fullName: ' ', mobile: 'abc', email: 'invalid', message: 'short', consent: false })).toEqual({
    fullName: expect.any(String), mobile: expect.any(String), email: expect.any(String), message: expect.any(String), consent: expect.any(String),
  })
  expect(validateEnquiry({ ...validValues, mobile: '1'.repeat(16) }).mobile).toBeTruthy()
  expect(validateEnquiry({ ...validValues, message: 'x'.repeat(2001) }).message).toBeTruthy()
  expect(whatsappUrl(null)).toBeNull()
  expect(whatsappUrl('+12025550147')).toBeNull()
  expect(enquiryWhatsappUrl('12025550147', { ...validValues, consent: false })).toBeNull()
  const result = enquiryWhatsappUrl('12025550147', validValues)!
  const url = new URL(result)
  expect(url.origin).toBe('https://wa.me')
  expect(url.searchParams.get('text')).toContain(validValues.message)
  expect(url.searchParams.get('text')).not.toContain('Email:')
  expect(new URL(enquiryWhatsappUrl('12025550147', { ...validValues, email: 'test@example.test' })!).searchParams.get('text')).toContain('Email: test@example.test')
  expect(enquiryWhatsappUrl(null, validValues)).toBeNull()
  expect(verifiedMapUrl('https://example.com/maps/embed')).toBeNull()
  expect(verifiedMapUrl('https://www.google.com/maps/embed-fake')).toBeNull()
  expect(verifiedMapUrl('https://www.google.com/maps/embed?pb=test')).toBeTruthy()
})

async function configureTestWhatsapp(page: Page) {
  // Browser-only interception: no fake contact data is written to application files.
  await page.route('**/src/config/client.ts*', async route => {
    const response = await route.fetch()
    const source = await response.text()
    expect(source).toMatch(/whatsapp:\s*null/)
    await route.fulfill({ response, body: source.replace(/whatsapp:\s*null/, 'whatsapp: "12025550147"') })
  })
}

test('contact form focuses errors and opens an encoded WhatsApp message only after consent', async ({ page }) => {
  await configureTestWhatsapp(page)
  await page.route('https://wa.me/**', route => route.fulfill({ contentType: 'text/html', body: '<title>Intercepted WhatsApp navigation</title>' }))
  await page.goto('/contact')
  const action = page.getByRole('button', { name: 'Continue to WhatsApp' })
  await expect(action).toBeEnabled()
  await action.click()
  await expect(page.getByLabel('Full Name', { exact: false })).toBeFocused()
  await expect(page.getByLabel('Full Name', { exact: false })).toHaveAttribute('aria-invalid', 'true')
  await expect(page.getByText('Please give consent before continuing to WhatsApp.')).toBeVisible()
  await page.getByLabel('Full Name', { exact: false }).fill(validValues.fullName)
  await page.getByLabel('Mobile Number', { exact: false }).fill(validValues.mobile)
  await page.getByLabel('Email Address (optional)').fill('invalid')
  await page.getByLabel('Enquiry Message', { exact: false }).fill(validValues.message)
  await page.getByRole('checkbox').check()
  await action.click()
  await expect(page.getByLabel('Email Address (optional)')).toBeFocused()
  await expect(page.getByText('Enter a valid email address or leave this field blank.')).toBeVisible()
  await page.getByLabel('Email Address (optional)').fill('')
  await action.click()
  await expect(page).toHaveURL(/^https:\/\/wa\.me\/12025550147\?text=/)
  expect(new URL(page.url()).searchParams.get('text')).toContain(validValues.message)
  expect(new URL(page.url()).searchParams.get('text')).not.toContain('Email:')
})

test('disabled contact form validates on blur and cannot send', async ({ page }) => {
  await page.goto('/contact')
  await page.getByLabel('Full Name', { exact: false }).focus()
  await page.getByLabel('Mobile Number', { exact: false }).fill('abc')
  await page.getByLabel('Enquiry Message', { exact: false }).focus()
  await expect(page.getByText('Enter your full name, between 2 and 100 characters.')).toBeVisible()
  await expect(page.getByText('Enter a valid 10-digit Indian mobile number starting with 6–9, optionally prefixed with +91.')).toBeVisible()
  await expect(page.getByRole('button', { name: 'WhatsApp unavailable' })).toBeDisabled()
  expect(await page.evaluate(() => Object.keys(localStorage))).toEqual(['apex-language'])
  await expect(page).toHaveURL(/\/contact$/)
})

test('configured contact channels, hours and verified map render without fake defaults', async ({ page }) => {
  await page.route('**/src/config/client.ts*', async route => {
    const response = await route.fetch()
    let source = await response.text()
    source = source.replace(/phone:\s*null/, 'phone: "+12025550147"')
      .replace(/email:\s*null/, 'email: "test@example.test"')
      .replace(/officeAddress:\s*null/, 'officeAddress: "Test-only address"')
      .replace(/openingHours:\s*\[\]/, 'openingHours: [{ days: "Test day", hours: "Test hours" }]')
      .replace(/googleMapsEmbedUrl:\s*null/, 'googleMapsEmbedUrl: "https://www.google.com/maps/embed?pb=test"')
    await route.fulfill({ response, body: source })
  })
  await page.route('https://www.google.com/maps/embed*', route => route.fulfill({ contentType: 'text/html', body: '<title>Test-only map frame</title>' }))
  await page.goto('/contact')
  await expect(page.locator('main').getByRole('link', { name: 'Call Us' })).toHaveAttribute('href', 'tel:+12025550147')
  await expect(page.locator('main a[href="mailto:test@example.test"]')).toBeVisible()
  await expect(page.locator('main').getByText('Test-only address')).toBeVisible()
  await expect(page.getByText('Test hours')).toBeVisible()
  await expect(page.getByTitle('Find our office')).toHaveAttribute('src', 'https://www.google.com/maps/embed?pb=test')
  await expect(page.getByRole('button', { name: 'WhatsApp unavailable' })).toBeDisabled()
})

