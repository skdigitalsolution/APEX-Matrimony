import { test, expect, type Page } from '@playwright/test'
import { contextWhatsappUrl, directionsUrl, emailUrl, enquiryWhatsappUrl, indianMobile, phoneUrl, validateEnquiry, type EnquiryValues } from '../src/utils/enquiry'
import { analyticsConfig } from '../src/config/analytics'
import { trackContact } from '../src/utils/analytics'

// Intercepted test data only. No business contact information is seeded in production.
const formValues: EnquiryValues = { fullName: '  Browser Fixture  ', mobile: '+91 9876543210', email: ' fixture@example.test ', message: '  Enquiry with & + ? and Marathi नमस्कार  ', consent: true }
async function configure(page: Page, options: { services?: boolean; phone?: boolean; whatsapp?: boolean } = {}) {
  await page.route('**/src/config/client.ts*', async route => {
    const response = await route.fetch()
    let source = await response.text()
    if (options.phone !== false) source = source.replace(/phone:\s*null/, 'phone: "+12025550147"')
    if (options.whatsapp !== false) source = source.replace(/whatsapp:\s*null/, 'whatsapp: "12025550147"')
    source = source.replace(/email:\s*null/, 'email: "fixture@example.test"').replace(/googleMapsUrl:\s*null/, 'googleMapsUrl: "https://www.google.com/maps/dir/?api=1&destination=test-only"')
    await route.fulfill({ response, body: source })
  })
  if (options.services) await page.route('**/src/data/services.ts*', async route => {
    const response = await route.fetch()
    const source = await response.text()
    const items = ['a', 'b'].map(id => ({ id: `fixture-${id}`, title: `Service fixture ${id}`, description: 'Browser-only layout fixture.', benefits: [], enquiryMessage: `Test-only enquiry for service ${id}.` }))
    await route.fulfill({ response, body: source.replace('enabled: false', 'enabled: true').replace('approved: false', 'approved: true').replace(/items:\s*\[\]/, `items: ${JSON.stringify(items)}`) })
  })
}

for (const width of [360, 390, 768, 1024, 1440, 1920]) for (const reduced of [false, true]) {
  test(`configured enquiry controls at ${width}px, ${reduced ? 'reduced' : 'normal'}`, async ({ page }) => {
    await configure(page)
    await page.setViewportSize({ width, height: 960 })
    await page.emulateMedia({ reducedMotion: reduced ? 'reduce' : 'no-preference' })
    const errors: string[] = []
    page.on('pageerror', error => errors.push(error.message))
    await page.goto('/')
    await page.evaluate(() => scrollTo({ top: 200, behavior: 'instant' }))
    const mobile = page.getByRole('navigation', { name: 'Quick contact' })
    const floating = page.getByRole('link', { name: 'Contact Apex Matrimony on WhatsApp (opens in a new tab)' })
    const sticky = page.locator('.mobile-sticky-enquiry')
    const actions = width < 768 ? sticky : width < 1024 ? mobile : floating
    await expect(actions).toBeVisible()
    if (!reduced && [390, 1440].includes(width)) await page.screenshot({ path: `artifacts/phase08-actions-fixture-${width}.png` })
    if (width < 768) {
      await expect(mobile).toBeHidden()
      await expect(sticky).toHaveAttribute('href', '/enquiry')
      await page.getByRole('button', { name: 'Open navigation' }).click()
      await expect(sticky).toBeHidden()
      await page.keyboard.press('Escape')
      await expect(sticky).toBeVisible()
    } else if (width < 1024) {
      await expect(floating).not.toBeVisible()
      await expect(mobile.getByRole('link', { name: 'Call', exact: true })).toHaveAttribute('href', 'tel:+12025550147')
      await expect(mobile.getByRole('link', { name: /WhatsApp/ })).toHaveAttribute('href', /^https:\/\/wa.me\//)
      await page.getByRole('button', { name: 'Open navigation' }).click()
      await expect(mobile).toHaveCount(0)
      await page.keyboard.press('Escape')
      await expect(mobile).toBeVisible()
      await mobile.getByRole('link', { name: 'Enquire' }).focus()
      await expect(mobile.getByRole('link', { name: 'Enquire' })).toBeFocused()
    } else {
      await expect(mobile).not.toBeVisible()
      const message = new URL((await floating.getAttribute('href'))!).searchParams.get('text')
      expect(message).toContain('visited your website')
      if (reduced) await expect(floating).toHaveCSS('transform', 'none')
    }
    await page.locator('.site-footer').scrollIntoViewIfNeeded()
    if (width < 768) await expect(actions).toBeVisible()
    else await expect(actions).not.toBeVisible()
    await page.goto('/contact')
    await page.locator('.enquiry-form').scrollIntoViewIfNeeded()
    await expect(page.locator('.mobile-contact-bar, .floating-whatsapp')).toHaveCount(0)
    await expect(page.getByRole('link', { name: 'Get Directions' })).toHaveAttribute('href', /^https:\/\/www.google.com\/maps\/dir/)
    await expect(page.getByLabel('Service of Interest (optional)')).toHaveCount(0)
    await page.getByLabel('Full Name', { exact: false }).fill('x')
    await page.getByLabel('Mobile Number', { exact: false }).fill('1234567890')
    await page.getByLabel('Email Address (optional)').fill('wrong')
    await page.getByLabel('Enquiry Message', { exact: false }).fill('short')
    await page.getByRole('button', { name: 'Continue to WhatsApp' }).click()
    await expect(page.getByLabel('Full Name', { exact: false })).toBeFocused()
    await expect(page.locator('.enquiry-form [role="alert"]')).toHaveCount(6)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    expect(await page.evaluate(() => Object.keys(localStorage))).toEqual(['apex-language'])
    if (!reduced && [390, 1440].includes(width)) await page.screenshot({ path: `artifacts/phase08-contact-fixture-${width}.png`, fullPage: true })
    expect(errors).toEqual([])
  })
}

test('Indian mobile validation, trimmed handoff and URL guards', () => {
  for (const input of ['9876543210', '+919876543210', '+91 9876543210', '98765 43210', '98765-43210']) expect(indianMobile(input)).toBe('+919876543210')
  for (const input of ['1234567890', '09876543210', '+1 2025550148', '919876543210', '987654321', '98765432100', '+91++9876543210', '98765abc43210']) expect(indianMobile(input)).toBeNull()
  expect(validateEnquiry(formValues)).toEqual({})
  expect(validateEnquiry({ ...formValues, email: '' })).toEqual({})
  expect(enquiryWhatsappUrl('12025550147', { ...formValues, consent: false })).toBeNull()
  const text = new URL(enquiryWhatsappUrl('12025550147', formValues)!).searchParams.get('text')!
  expect(text).toContain('Full name: Browser Fixture\nMobile: +919876543210\nEmail: fixture@example.test')
  expect(text).toContain(formValues.message.trim())
  expect(text).not.toContain('  ')
  expect(phoneUrl('javascript:alert(1)')).toBeNull()
  expect(emailUrl('test@example.test?bcc=someone@example.test')).toBeNull()
  for (const url of ['javascript:alert(1)', 'https://www.google.com.evil.test/maps/dir/', 'https://evil.test/maps', 'https://www.google.com@evil.test/maps', 'http://www.google.com/maps']) expect(directionsUrl(url)).toBeNull()
  expect(directionsUrl('https://maps.app.goo.gl/browser-fixture')).toBeTruthy()
})

test('context templates use official encoded click-to-chat URLs', () => {
  const messages = new Set<string>()
  for (const context of ['general', 'homepage', 'service', 'consultation'] as const) {
    expect(contextWhatsappUrl(null, context)).toBeNull()
    const url = new URL(contextWhatsappUrl('12025550147', context, 'Fixture & नमस्कार +')!)
    expect(url.origin).toBe('https://wa.me')
    messages.add(url.searchParams.get('text')!)
    if (context === 'service') expect(url.searchParams.get('text')).toContain('Fixture & नमस्कार +')
  }
  expect(messages.size).toBe(4)
})

test('approved service selection and invalid identifiers fail closed', async ({ page }) => {
  await configure(page, { services: true })
  await page.goto('/contact?service=fixture-b')
  const selector = page.getByLabel('Service of Interest (optional)')
  await expect(selector).toHaveValue('fixture-b')
  await expect(page.getByLabel('Enquiry Message', { exact: false })).toHaveValue('Test-only enquiry for service b.')
  await selector.selectOption('fixture-a')
  await expect(page.getByLabel('Enquiry Message', { exact: false })).toHaveValue('Test-only enquiry for service a.')
  await page.getByLabel('Enquiry Message', { exact: false }).fill('My own enquiry text must be preserved.')
  await selector.selectOption('fixture-b')
  await expect(page.getByLabel('Enquiry Message', { exact: false })).toHaveValue('My own enquiry text must be preserved.')
  await page.goto('/contact?service=%3Cscript%3E&context=untrusted')
  await expect(selector).toHaveValue('')
  await expect(page.getByLabel('Enquiry Message', { exact: false })).toHaveValue('')
  await selector.evaluate(element => { element.append(new Option('Untrusted', 'untrusted')) })
  await selector.selectOption('untrusted')
  await page.getByRole('button', { name: 'Continue to WhatsApp' }).click()
  await expect(page.getByText('Choose an available service or select General enquiry.')).toBeVisible()
})

test('handoff preserves approved service, requires consent and prevents duplicate requests', async ({ page }) => {
  await configure(page, { services: true })
  const destinations: string[] = []
  await page.route('https://wa.me/**', route => { destinations.push(route.request().url()); return route.abort('aborted') })
  await page.goto('/contact?service=fixture-a')
  await page.getByLabel('Full Name', { exact: false }).fill(formValues.fullName)
  await page.getByLabel('Mobile Number', { exact: false }).fill(formValues.mobile)
  await page.getByLabel('Email Address (optional)').fill(formValues.email)
  await page.getByLabel('Enquiry Message', { exact: false }).fill(formValues.message)
  await page.getByRole('button', { name: 'Continue to WhatsApp' }).click()
  await expect(page.getByRole('checkbox')).toBeFocused()
  expect(destinations).toHaveLength(0)
  await page.getByRole('checkbox').check()
  await page.locator('.enquiry-form').evaluate(form => { (form as HTMLFormElement).requestSubmit(); (form as HTMLFormElement).requestSubmit() })
  await expect.poll(() => destinations.length).toBe(1)
  await expect(page.getByRole('button', { name: 'WhatsApp handoff prepared' })).toBeDisabled()
  expect(new URL(destinations[0]).searchParams.get('text')).toContain('Service: Service fixture a')
  await expect(page.getByRole('status')).toContainText('This website cannot confirm delivery.')
  await page.locator('.enquiry-form').evaluate(form => (form as HTMLFormElement).requestSubmit())
  expect(destinations).toHaveLength(1)
  await page.getByRole('button', { name: 'Prepare another enquiry' }).click()
  await expect(page.getByRole('button', { name: 'Continue to WhatsApp' })).toBeEnabled()
})

test('analytics is opt-in, uses fixed payloads and isolates handler failures', () => {
  const events: unknown[] = []
  analyticsConfig.handler = event => { events.push(event) }
  trackContact('whatsapp_click', 'contact')
  expect(events).toEqual([])
  analyticsConfig.enabled = true
  try {
    for (const name of ['whatsapp_click', 'phone_click', 'email_click', 'enquiry_handoff', 'service_enquiry_click', 'directions_click'] as const) trackContact(name, 'contact')
    expect(events).toHaveLength(6)
    events.forEach(event => expect(Object.keys(event as object)).toEqual(['name', 'source']))
    analyticsConfig.handler = () => { throw Error('Test-only tracking failure') }
    expect(() => trackContact('enquiry_handoff', 'form')).not.toThrow()
  } finally { analyticsConfig.enabled = false; analyticsConfig.handler = null }
})

test('missing configuration hides contact controls, service selector and maps', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 960 })
  await page.goto('/contact?service=unapproved')
  await expect(page.locator('.mobile-contact-bar, .floating-whatsapp, .mobile-contact-reserve')).toHaveCount(0)
  await expect(page.locator('a[href^="tel:"], a[href^="mailto:"], a[href^="https://wa.me/"], iframe')).toHaveCount(0)
  await expect(page.getByLabel('Service of Interest (optional)')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'WhatsApp unavailable' })).toBeDisabled()
})

for (const method of ['phone', 'whatsapp'] as const) test(`${method}-only configuration exposes only available mobile methods`, async ({ page }) => {
  await configure(page, { phone: method === 'phone', whatsapp: method === 'whatsapp' })
  await page.setViewportSize({ width: 390, height: 960 })
  await page.goto('/')
  await page.evaluate(() => scrollTo({ top: 200, behavior: 'instant' }))
  const actions = page.getByRole('navigation', { name: 'Quick contact' })
  await expect(actions).toBeHidden()
  await expect(page.locator('.mobile-sticky-enquiry')).toBeVisible()
  await expect(actions.getByRole('link')).toHaveCount(0)
  await expect(actions.getByRole('link', { name: method === 'phone' ? /WhatsApp/ : 'Call', exact: method !== 'phone' })).toHaveCount(0)
})


test('rendered contact links emit only approved analytics fields', async ({ page }) => {
  await configure(page, { services: true })
  await page.addInitScript(() => {
    Object.assign(window, { contactTestEvents: [] })
    document.addEventListener('click', event => { if ((event.target as Element).closest('a')) event.preventDefault() }, true)
  })
  await page.route('**/src/config/analytics.ts*', async route => {
    const response = await route.fetch()
    const source = await response.text()
    await route.fulfill({ response, body: source.replace('enabled: false', 'enabled: true').replace(/handler:\s*null/, 'handler: (event) => window.contactTestEvents.push(event)') })
  })
  await page.goto('/contact')
  await page.locator('main a[href^="tel:"]').first().click()
  await page.locator('main a[href^="mailto:"]').click()
  await page.locator('main a[href^="https://wa.me/"]').click()
  await page.getByRole('link', { name: 'Get Directions' }).click()
  const readEvents = () => page.evaluate(() => (window as typeof window & { contactTestEvents: { name: string; source: string }[] }).contactTestEvents)
  expect(await readEvents()).toEqual([
    { name: 'phone_click', source: 'contact' }, { name: 'email_click', source: 'contact' },
    { name: 'whatsapp_click', source: 'contact' }, { name: 'directions_click', source: 'contact' },
  ])
  await page.route('https://wa.me/**', route => route.abort('aborted'))
  await page.getByLabel('Full Name', { exact: false }).fill(formValues.fullName)
  await page.getByLabel('Mobile Number', { exact: false }).fill(formValues.mobile)
  await page.getByLabel('Enquiry Message', { exact: false }).fill(formValues.message)
  await page.getByRole('checkbox').check()
  await page.getByRole('button', { name: 'Continue to WhatsApp' }).click()
  await expect(page.getByRole('button', { name: 'WhatsApp handoff prepared' })).toBeDisabled()
  expect((await readEvents()).at(-1)).toEqual({ name: 'enquiry_handoff', source: 'form' })
  expect(JSON.stringify(await readEvents())).not.toContain('Browser Fixture')
  await page.goto('/services')
  await page.getByRole('link', { name: 'Enquire about Service fixture a' }).click()
  const events = await page.evaluate(() => (window as typeof window & { contactTestEvents: { name: string; source: string }[] }).contactTestEvents)
  // Each full document navigation starts a fresh fixture event buffer.
  expect(events).toEqual([{ name: 'service_enquiry_click', source: 'services' }])
})

test('consultation CTA opens the private matrimonial enquiry route', async ({ page }) => {
  await page.goto('/how-it-works')
  await page.getByRole('link', { name: 'Consultation Enquiries', exact: true }).click()
  await expect(page).toHaveURL(/\/enquiry\?context=consultation$/)
  await expect(page.getByRole('heading', { name: 'Basic information', exact: true })).toBeVisible()
  await expect(page.getByLabel('Full Name', { exact: false })).toHaveValue('')
})




