import { test, expect } from '@playwright/test'

// These are browser-intercepted structural fixtures, never production content.
test('approved service layouts, anchors and enquiry context', async ({ page }) => {
  const fixtures = ['a', 'b'].map(id => ({ id: `specimen-${id}`, title: `Layout specimen ${id}`, description: 'Test-only service description.', benefits: ['Test-only benefit'], enquiryMessage: `Test-only enquiry for specimen ${id}.`, image: { src: '__test-image.svg', alt: 'Test-only layout rectangle', width: 900, height: 600, approved: true, provenance: 'Local browser test fixture' } }))
  await page.route('**/__test-image.svg', route => route.fulfill({ contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="900" height="600"><rect width="900" height="600" fill="#f2e8db"/></svg>' }))
  await page.route('**/src/data/services.ts*', async route => {
    const response = await route.fetch()
    const source = await response.text()
    const body = source.replace('enabled: false', 'enabled: true').replace('approved: false', 'approved: true').replace(/items:\s*\[\]/, `items: ${JSON.stringify(fixtures)}`)
    await route.fulfill({ response, body })
  })
  await page.goto('/')
  await page.getByRole('link', { name: 'Enquire about Layout specimen a' }).click()
  await expect(page).toHaveURL(/\/enquiry\?service=specimen-a$/)
  await expect(page.getByLabel('Full Name', { exact: false })).toBeVisible()
  await page.goto('/services')
  const anchors = page.getByRole('navigation', { name: 'Explore services' })
  await expect(anchors.getByRole('link', { name: 'Layout specimen a' })).toHaveAttribute('href', '#service-specimen-a')
  await expect(page.locator('#service-specimen-b .image-text-reverse')).toHaveCount(1)
  await expect(page.getByText('Test-only benefit')).toHaveCount(2)
  await expect(page.getByAltText('Test-only layout rectangle').first()).toBeVisible()
  await page.getByRole('link', { name: 'Enquire about Layout specimen b' }).click()
  await expect(page).toHaveURL(/\/enquiry\?service=specimen-b$/)
  await expect(page.getByLabel('Full Name', { exact: false })).toBeVisible()
  await page.goto('/contact?service=unapproved-or-unknown')
  await expect(page.getByLabel('Enquiry Message', { exact: false })).toHaveValue('')
})

test('approved process timeline adapts to mobile and supports reduced motion', async ({ page }) => {
  await page.route('**/src/data/home.ts*', async route => {
    const response = await route.fetch()
    const source = await response.text()
    const body = source.replace(/(process:\s*\{\s*)enabled: false,\s*approved: false/, '$1enabled: true, approved: true')
    expect(body).not.toBe(source)
    await route.fulfill({ response, body })
  })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 1440, height: 960 })
  await page.goto('/how-it-works')
  const steps = page.locator('.process-timeline > li')
  await expect(steps).toHaveCount(3)
  const firstDesktop = await steps.nth(0).boundingBox()
  const secondDesktop = await steps.nth(1).boundingBox()
  expect(secondDesktop!.x).toBeGreaterThan(firstDesktop!.x)
  await page.setViewportSize({ width: 360, height: 960 })
  expect((await steps.nth(0).boundingBox())!.x).toBe((await steps.nth(1).boundingBox())!.x)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
})

test('only approved FAQ answers are published', async ({ page }) => {
  await page.route('**/src/data/faqs.ts*', async route => {
    const response = await route.fetch()
    const source = await response.text()
    const fixtures = [
      { id: 'approved-question', title: 'Approved test question?', content: 'Test-only approved answer.', approved: true },
      { id: 'hidden-question', title: 'Unapproved test question?', content: 'This must stay hidden.', approved: false },
    ]
    await route.fulfill({ response, body: source.replace('enabled: false', 'enabled: true').replace('approved: false', 'approved: true').replace(/items:\s*\[\]/, `items: ${JSON.stringify(fixtures)}`) })
  })
  await page.route('**/src/data/pages.ts*', async route => {
    const response = await route.fetch()
    const source = await response.text()
    await route.fulfill({ response, body: source.replaceAll(/faqIds:\s*\[\]/g, 'faqIds: ["approved-question", "hidden-question"]') })
  })
  await page.goto('/services')
  await page.getByRole('button', { name: 'Approved test question?' }).click()
  await expect(page.getByRole('region', { name: 'Approved test question?' })).toBeVisible()
  await expect(page.getByText('This must stay hidden.')).toHaveCount(0)
})
