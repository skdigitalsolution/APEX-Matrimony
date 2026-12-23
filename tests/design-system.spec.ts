import { test, expect } from '@playwright/test'

for (const width of [360, 390, 768, 1024, 1440, 1920]) {
  test(`design system and navigation at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    const errors: string[] = []
    page.on('pageerror', error => errors.push(error.message))
    await page.goto('/design-system')
    await expect(page.getByRole('heading', { level: 1 }).first()).toContainText('A considered expression')
    await page.evaluate(() => document.fonts.ready)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
    const primary = page.getByRole('button', { name: 'Primary action' })
    expect((await primary.boundingBox())!.height).toBeGreaterThanOrEqual(44)
    await expect(page.getByLabel('Name', { exact: false })).toBeVisible()
    await page.getByRole('button', { name: 'How does this accordion behave?' }).click()
    await expect(page.getByRole('region', { name: 'How does this accordion behave?' })).toBeVisible()
    await page.getByRole('button', { name: 'Where will approved content appear?' }).click()
    await expect(page.getByRole('region', { name: 'How does this accordion behave?' })).toBeHidden()
    await page.getByLabel('Enquiry type').selectOption('general')
    await expect(page.getByRole('button', { name: 'Unavailable', exact: true }).first()).toBeDisabled()
    await page.evaluate(() => window.scrollTo(0, 0))
    if (width < 1024) {
      const toggle = page.getByRole('button', { name: 'Open navigation' })
      await toggle.click()
      await expect(page.getByRole('navigation', { name: 'Mobile navigation' })).toBeVisible()
      expect(await page.evaluate(() => document.body.style.overflow)).toBe('hidden')
      await page.getByRole('navigation', { name: 'Mobile navigation' }).getByRole('link', { name: 'Enquire Now' }).focus()
      await page.keyboard.press('Tab')
      await expect(page.locator('header a').first()).toBeFocused()
      await page.keyboard.press('Escape')
      await expect(toggle).toBeFocused()
      expect(await page.evaluate(() => document.body.style.overflow)).not.toBe('hidden')
      await toggle.click()
      await page.getByRole('navigation', { name: 'Mobile navigation' }).getByRole('link', { name: 'About Us' }).click()
      await expect(page).toHaveURL(/\/about$/)
      await expect(page.getByRole('heading', { name: 'About Us', exact: true })).toBeVisible()
      expect(await page.evaluate(() => document.body.style.overflow)).not.toBe('hidden')
    } else {
      await expect(page.getByRole('navigation', { name: 'Main navigation', exact: true })).toBeVisible()
      expect((await page.locator('header').boundingBox())!.height).toBeLessThan(90)
    }
    await page.goto('/design-system')
    await expect(page.getByRole('heading', { level: 1 }).first()).toContainText('A considered expression')
    await page.evaluate(() => document.fonts.ready)
    const reveal = page.getByText('Scroll entrance with a restrained 18px rise.')
    await reveal.scrollIntoViewIfNeeded()
    await expect(reveal.locator('../..')).toHaveCSS('opacity', '1')
    await page.evaluate(() => window.scrollTo(0, 0))
    await page.screenshot({ path: `test-results/design-system-${width}.png`, fullPage: true })
    expect(errors).toEqual([])
  })
}

test('reduced motion, direct routes and unconfigured client details', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/design-system')
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior)).toBe('auto')
  await expect(page.getByRole('link', { name: /WhatsApp/ })).toHaveCount(0)
  await expect(page.locator('footer address')).toHaveCount(0)
  await expect(page.getByRole('navigation', { name: 'Main navigation', exact: true }).getByRole('link', { name: /Design system/ })).toHaveCount(0)
  for (const [path, title] of [['/', 'Where Beautiful Journeys Begin'], ['/about', 'About Us'], ['/services', 'Matrimony Services'], ['/how-it-works', 'How It Works'], ['/contact', 'Contact Us'], ['/unknown-route', '404 — Page not found']]) {
    await page.goto(path)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(title)
  }
})
