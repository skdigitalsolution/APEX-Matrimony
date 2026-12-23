import { test, expect } from '@playwright/test'
import { homeContent, isApprovedImage, isPublished } from '../src/data/home'

for (const width of [360, 390, 768, 1024, 1440, 1920]) {
  test(`homepage at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 960 })
    const errors: string[] = []
    const brokenRequests: string[] = []
    page.on('pageerror', error => errors.push(error.message))
    page.on('response', response => { if (response.status() >= 400) brokenRequests.push(response.url()) })
    await page.goto('/')
    await page.evaluate(() => document.fonts.ready)
    await expect(page).toHaveTitle(homeContent.meta.title)
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', homeContent.meta.description)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(homeContent.hero.title)
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    for (const label of ['Enquire Now', 'Explore Services', 'More About Apex', 'Contact Us']) {
      const link = page.locator('main').getByRole('link', { name: label, exact: true })
      await expect(link).toHaveAttribute('href', /\/(contact|enquiry|services|about)$/)
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44)
    }
    await expect(page.getByRole('link', { name: /WhatsApp/ })).toHaveCount(0)
    for (const name of ['Matrimony services', 'How it works', 'Why choose Apex Matrimony', 'Success stories', 'Client testimonials', 'Frequently asked questions']) {
      await expect(page.getByRole('region', { name, exact: true })).toHaveCount(0)
    }
    await expect(page.getByRole('region', { name: 'Maharashtrian wedding gallery' }).getByRole('button', { name: /View photograph:/ })).toHaveCount(6)
    await page.getByRole('link', { name: 'Discover Apex Matrimony' }).click()
    await expect(page).toHaveURL(/#introduction$/)
    await page.getByRole('heading', { name: 'Begin Your Journey Together' }).scrollIntoViewIfNeeded()
    await expect(page.locator('.home-final-cta').locator('.button').first()).toBeVisible()
    // Screenshots use reduced motion so every reveal is visible without timing artifacts.
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    await page.evaluate(() => document.fonts.ready)
    await page.locator('main img[loading="lazy"]').evaluateAll(images => images.forEach(image => image.setAttribute('loading', 'eager')))
    await page.evaluate(() => Promise.all(Array.from(document.images).map(image => image.decode())))
    await page.screenshot({ path: `artifacts/homepage-${width}.png`, fullPage: true })
    const imagesValid = await page.locator('img').evaluateAll(images => images.every(image => image instanceof HTMLImageElement && image.complete && image.naturalWidth > 0))
    expect(imagesValid).toBe(true)
    if (width < 1024) {
      await page.getByRole('button', { name: 'Open navigation' }).click()
      expect(await page.evaluate(() => document.body.style.overflow)).toBe('hidden')
      await page.getByRole('navigation', { name: 'Mobile navigation' }).getByRole('link', { name: 'Contact Us', exact: true }).click()
      await expect(page).toHaveURL(/\/contact$/)
      expect(await page.evaluate(() => document.body.style.overflow)).not.toBe('hidden')
    } else {
      await page.locator('main').getByRole('link', { name: 'Explore Services', exact: true }).click()
      await expect(page).toHaveURL(/\/services$/)
    }
    expect(errors).toEqual([])
    expect(brokenRequests).toEqual([])
  })
}

test('approval gates and image requirements', () => {
  const section = { ...homeContent.process, enabled: true }
  expect(isPublished(section)).toBe(false)
  expect(isPublished({ ...section, approved: true })).toBe(true)
  expect(isPublished({ ...section, approved: true, items: [] })).toBe(false)
  expect(isApprovedImage(null)).toBe(false)
  expect(isApprovedImage({ src: 'images/example.webp', width: 1200, height: 800, alt: '', provenance: '', approved: true })).toBe(false)
})

test('reduced motion removes homepage transforms', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  expect(await page.locator('.hero-content').evaluate(element => getComputedStyle(element).transform)).toBe('none')
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior)).toBe('auto')
  await expect(page.locator('.intro-copy')).toHaveCSS('opacity', '1')
})
