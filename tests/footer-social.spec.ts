import { test, expect } from '@playwright/test'
for (const width of [390, 768, 1440]) {
  test(`footer social links at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/')
    const social = page.locator('.footer-social')
    const facebook = social.locator('a').nth(0)
    const instagram = social.locator('a').nth(1)
    await expect(facebook).toHaveAttribute('href', 'https://www.facebook.com/profile.php?id=61598487860635')
    await expect(instagram).toHaveAttribute('href', 'https://www.instagram.com/apexbhagya/')
    for (const link of [facebook, instagram]) {
      await expect(link).toHaveAttribute('target', '_blank')
      await expect(link).toHaveAttribute('rel', 'noopener noreferrer')
    }
    expect((await facebook.boundingBox())!.y).toBe((await instagram.boundingBox())!.y)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    await expect(facebook).toHaveAttribute('aria-label', /Facebook/)
    await page.locator('.language-switcher button[lang="mr"]').first().click()
    await expect(facebook).toHaveAttribute('aria-label', /\u092b\u0947\u0938\u092c\u0941\u0915/)
  })
}
