import { test, expect } from '@playwright/test'
import sharp from 'sharp'
import { stat, readFile } from 'node:fs/promises'
import { visualAssets } from '../src/data/visual-assets'

const routes = ['/', '/about', '/services', '/how-it-works', '/contact']
for (const width of [360, 390, 768, 1024, 1440, 1920]) {
  test(`all five pages load local responsive imagery at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 960 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    const errors: string[] = []
    page.on('pageerror', error => errors.push(error.message))
    page.on('response', response => { if (response.status() >= 400) errors.push(response.url()) })
    for (const route of routes) {
      await page.goto(route)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      const images = page.locator('main img')
      expect(await images.count()).toBeGreaterThan(0)
      await images.evaluateAll(items => items.forEach(item => item.setAttribute('loading', 'eager')))
      await page.evaluate(() => Promise.all(Array.from(document.images).map(image => image.decode())))
      const actual = await images.evaluateAll(items => items.map(item => ({ src: (item as HTMLImageElement).currentSrc, width: (item as HTMLImageElement).naturalWidth, alt: item.getAttribute('alt'), dimensions: Boolean(item.getAttribute('width') && item.getAttribute('height')) })))
      for (const image of actual) {
        expect(image.width).toBeGreaterThan(0)
        expect(image.src).toMatch(/^http:\/\/127\.0\.0\.1:5173\/images\/wedding\/.+\.webp$/)
        expect(image.alt).toMatch(/AI-generated/)
        expect(image.dimensions).toBe(true)
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
      if (route === '/') {
        const hero = page.locator('.hero-photo img')
        expect(await hero.evaluate(image => (image as HTMLImageElement).currentSrc)).toContain(width < 1024 ? 'hero-mobile' : 'hero-desktop')
        await expect(hero).toHaveAttribute('fetchpriority', 'high')
        await expect(page.locator('.hero-fallback')).toHaveCount(0)
        const gallery = page.getByRole('region', { name: 'Maharashtrian wedding gallery' })
        await expect(gallery).toContainText('AI-generated')
        const trigger = gallery.getByRole('button', { name: /View photograph:/ }).first()
        await trigger.click()
        await expect(page.getByRole('dialog')).toBeVisible()
        await page.keyboard.press('ArrowRight')
        await expect(page.getByRole('dialog').getByText('2 / 6')).toBeVisible()
        await page.keyboard.press('Escape')
        await expect(trigger).toBeFocused()
      }
    }
    expect(errors).toEqual([])
  })
}

test('optimized file inventory, budgets and prepared-only image separation', async () => {
  const sources = new Set<string>()
  for (const asset of Object.values(visualAssets)) {
    expect(asset.approved).toBe(true)
    expect(sources.has(asset.src)).toBe(false)
    sources.add(asset.src)
    const file = `public/${asset.src}`
    const metadata = await sharp(file).metadata()
    expect(metadata.format).toBe('webp')
    expect(metadata.width).toBe(asset.width)
    expect(metadata.height).toBe(asset.height)
    expect((await stat(file)).size).toBeLessThan(320 * 1024)
    for (const variant of asset.variants) expect((await stat(`public/${variant.src}`)).size).toBeGreaterThan(0)
  }
  expect(sources.size).toBe(15)
  expect((await stat('assets-source/phase06/prepared/why-choose.webp')).size).toBeGreaterThan(0)
  const social = await sharp('public/images/social/apex-matrimony.png').metadata()
  expect([social.width, social.height]).toEqual([1200, 630])
  expect((await readFile('public/favicon/favicon.svg', 'utf8'))).toContain('data:image/png;base64,')
})
