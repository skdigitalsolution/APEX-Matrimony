import { test, expect } from '@playwright/test'

for (const width of [390, 767, 768, 1440]) {
  test(`responsive hero at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 })
    await page.goto('/')
    const banner = page.locator('.hero-banner')
    const size = width <= 767 ? 'mobile' : 'desktop'
    await expect.poll(() => banner.evaluate((image: HTMLImageElement) => image.currentSrc)).toContain(`responsive-${size}-en.webp`)
    await expect(banner).toHaveJSProperty('naturalWidth', width <= 767 ? 941 : 1672)
    const box = (await banner.boundingBox())!
    expect(Math.abs(box.width - width)).toBeLessThan(1)
    expect(Math.abs(box.width / box.height - (width <= 767 ? 941 / 1672 : 1672 / 941))).toBeLessThan(0.01)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    await expect(page.locator('.hero-banner-whatsapp')).toHaveAttribute('href', 'https://wa.me/919969324544')
    await expect(page.locator('.hero-banner-email')).toHaveAttribute('href', 'mailto:apexbhagyavadhuvarsuchak94@gmail.com')
    await expect(page.locator('.hero-banner-website')).toHaveAttribute('href', 'https://www.apexbhagya.com')
    await page.locator('.language-switcher button[lang="mr"]').first().click()
    await expect.poll(() => banner.evaluate((image: HTMLImageElement) => image.currentSrc)).toContain(`responsive-${size}-mr.webp`)
    await page.reload()
    await expect.poll(() => banner.evaluate((image: HTMLImageElement) => image.currentSrc)).toContain(`responsive-${size}-mr.webp`)
  })
}
