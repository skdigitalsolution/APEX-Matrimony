import { test, expect, type Page } from '@playwright/test'
import type { HomeImage, Story, Testimonial } from '../src/data/home'
import { approvedStories, approvedTestimonials, uniqueApprovedImages, weddingDateLabel } from '../src/utils/publication'

const image: HomeImage = { src: '__gallery/landscape.svg', width: 1200, height: 800, alt: 'Landscape layout specimen', approved: true, provenance: 'Browser-only fixture', assetId: 'landscape-fixture', credit: 'Test fixture, not wedding photography' }
const portrait: HomeImage = { ...image, src: '__gallery/portrait.svg', width: 800, height: 1200, alt: 'Portrait layout specimen', assetId: 'portrait-fixture' }
const third: HomeImage = { ...image, src: '__gallery/square.svg', width: 900, height: 900, alt: 'Square layout specimen', assetId: 'square-fixture' }
const collection = [image, portrait, third, { ...image, src: '/__gallery/landscape.svg?v=2' }, { ...portrait, src: '__gallery/alternate-crop.svg' }, { ...image, src: '__gallery/unapproved.svg', approved: false }]

async function fixtures(page: Page, options: { galleryApproved?: boolean; customerSections?: boolean; images?: HomeImage[] } = {}) {
  await page.route('**/__gallery/**', route => route.fulfill({ contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800"><rect width="1200" height="800" fill="#f2e8db"/><text x="60" y="100" fill="#711c35" font-size="36">LAYOUT TEST FIXTURE ONLY</text></svg>' }))
  await page.route('**/src/data/home.ts*', async route => {
    const response = await route.fetch()
    let source = await response.text()
    source = source.replace(/gallery:\s*\{[\s\S]*?\},(?=\s*stories:)/, `gallery: ${JSON.stringify({ enabled: true, approved: options.galleryApproved !== false, eyebrow: 'Gallery fixture', title: 'Layout test fixtures', description: 'Browser fixtures, not wedding photography.', items: options.images ?? collection })},`)
    if (options.customerSections) {
      const story = { title: 'Story layout specimen', names: ['First test contributor', 'Second test contributor'], story: 'Test-only approved narrative. This is not a customer story.', image, weddingDate: '2026-01-02', approved: true, consent: true }
      const quotes = [
        { quote: 'Test-only responsive quote. This is not a customer review.', attribution: 'Test contributor', approved: true, consent: true },
        { quote: 'Hidden without permission', attribution: 'Unapproved specimen', approved: true, consent: false },
      ]
      source = source.replace(/(stories:\s*\{)[\s\S]*?items:\s*\[\]/, match => match.replace('enabled: false', 'enabled: true').replace('approved: false', 'approved: true').replace(/items:\s*\[\]/, `items: ${JSON.stringify([story, { ...story, title: 'Hidden story without approval', approved: false }])}`))
      source = source.replace(/(testimonials:\s*\{)[\s\S]*?items:\s*\[\]/, match => match.replace('enabled: false', 'enabled: true').replace('approved: false', 'approved: true').replace(/items:\s*\[\]/, `items: ${JSON.stringify(quotes)}`))
    }
    await route.fulfill({ response, body: source })
  })
}

for (const width of [360, 390, 768, 1024, 1440, 1920]) {
  test(`gallery, stories and testimonials at ${width}px`, async ({ page }) => {
    await fixtures(page, { customerSections: true })
    await page.setViewportSize({ width, height: 960 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    const errors: string[] = []
    page.on('pageerror', error => errors.push(error.message))
    await page.goto('/')
    const gallery = page.getByRole('region', { name: 'Maharashtrian wedding gallery' })
    await expect(gallery.getByRole('button', { name: /View photograph:/ })).toHaveCount(3)
    await expect(gallery.locator('.gallery-portrait')).toHaveCount(2)
    await expect(gallery.locator('img').first()).toHaveAttribute('loading', 'lazy')
    await expect(page.getByText('Hidden story without approval')).toHaveCount(0)
    await expect(page.getByText('Hidden without permission')).toHaveCount(0)
    await expect(page.getByRole('region', { name: 'Success stories' }).getByText('First test contributor & Second test contributor')).toBeVisible()
    await expect(page.locator('time[datetime="2026-01-02"]')).toHaveText('2 January 2026')
    await expect(page.getByRole('region', { name: 'Client testimonials' }).getByRole('blockquote')).toHaveCount(1)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    const trigger = gallery.getByRole('button', { name: 'View photograph: Landscape layout specimen' })
    await trigger.click()
    const dialog = page.getByRole('dialog', { name: 'Wedding gallery' })
    await expect(dialog).toBeVisible()
    await expect(page.getByRole('button', { name: 'Close gallery' })).toBeFocused()
    expect(await page.evaluate(() => document.body.style.overflow)).toBe('hidden')
    await expect(dialog.getByText('1 / 3')).toBeVisible()
    await page.keyboard.press('ArrowRight')
    await expect(dialog.getByText('2 / 3')).toBeVisible()
    await expect(dialog.getByRole('img')).toHaveAttribute('alt', portrait.alt)
    await page.keyboard.press('End')
    await expect(dialog.getByText('3 / 3')).toBeVisible()
    await dialog.getByRole('button', { name: 'Next photograph' }).click()
    await expect(dialog.getByText('1 / 3')).toBeVisible()
    await page.keyboard.press('ArrowLeft')
    await expect(dialog.getByText('3 / 3')).toBeVisible()
    await page.keyboard.press('Home')
    await expect(dialog.getByText('1 / 3')).toBeVisible()
    for (let index = 0; index < 5; index++) {
      await page.keyboard.press('Tab')
      expect(await dialog.evaluate(element => element.contains(document.activeElement))).toBe(true)
    }
    if (width === 390 || width === 1440) await page.screenshot({ path: `artifacts/phase05-gallery-fixture-${width}.png` })
    await page.keyboard.press('Escape')
    await expect(dialog).not.toBeVisible()
    await expect(trigger).toBeFocused()
    expect(await page.evaluate(() => document.body.style.overflow)).not.toBe('hidden')
    await trigger.click()
    await page.getByRole('button', { name: 'Close gallery' }).click()
    await expect(trigger).toBeFocused()
    expect(errors).toEqual([])
  })
}

test('all approval and consent gates fail closed', () => {
  expect(uniqueApprovedImages(collection)).toHaveLength(3)
  const story: Story = { title: 'Test-only title', names: ['A', 'B'], story: 'Test-only text', image, approved: true, consent: true }
  expect(approvedStories([story, { ...story, approved: false }, { ...story, consent: false }, { ...story, names: [] }, { ...story, story: ' ' }])).toEqual([story])
  const quote: Testimonial = { quote: 'Test-only text', attribution: 'Test-only attribution', approved: true, consent: true }
  expect(approvedTestimonials([quote, { ...quote, approved: false }, { ...quote, consent: false }, { ...quote, quote: ' ' }])).toEqual([quote])
  expect(weddingDateLabel(undefined)).toBeNull()
  expect(weddingDateLabel('2026-02-30')).toBeNull()
  expect(weddingDateLabel('not-a-date')).toBeNull()
  expect(weddingDateLabel('2026-01-02')).toBe('2 January 2026')
})

test('unapproved gallery emits no empty section or modal', async ({ page }) => {
  await fixtures(page, { galleryApproved: false })
  await page.goto('/')
  await expect(page.getByRole('region', { name: 'Maharashtrian wedding gallery' })).toHaveCount(0)
  await expect(page.locator('dialog')).toHaveCount(0)
})

test('single photograph uses full rendition, hides navigation and closes from backdrop', async ({ page }) => {
  await fixtures(page, { images: [{ ...image, fullSrc: '__gallery/full.svg' }] })
  await page.goto('/')
  const trigger = page.getByRole('button', { name: 'View photograph: Landscape layout specimen' })
  await trigger.click()
  const dialog = page.getByRole('dialog', { name: 'Wedding gallery' })
  await expect(dialog.getByRole('img')).toHaveAttribute('src', /__gallery\/full\.svg$/)
  await expect(dialog.getByRole('button', { name: 'Next photograph' })).toHaveCount(0)
  await expect(dialog.getByText('1 / 1')).toBeVisible()
  await page.keyboard.press('Tab')
  await expect(dialog.getByRole('button', { name: 'Close gallery' })).toBeFocused()
  await page.mouse.click(2, 2)
  await expect(dialog).not.toBeVisible()
  await expect(trigger).toBeFocused()
})

test('empty approved gallery remains completely hidden', async ({ page }) => {
  await fixtures(page, { images: [] })
  await page.goto('/')
  await expect(page.getByRole('region', { name: 'Maharashtrian wedding gallery' })).toHaveCount(0)
  await expect(page.locator('dialog')).toHaveCount(0)
})
