import { test, expect, type Page } from '@playwright/test'

async function navigate(page: Page, label: string, width: number) {
  if (width < 1024) {
    await page.getByRole('button', { name: 'Open navigation' }).click()
    await page.getByRole('navigation', { name: 'Mobile navigation' }).getByRole('link', { name: label, exact: true }).click()
  } else await page.getByRole('navigation', { name: 'Main navigation', exact: true }).getByRole('link', { name: label, exact: true }).click()
}

for (const width of [360, 390, 768, 1024, 1440, 1920]) {
  for (const reduced of [false, true]) {
    test(`motion and interaction at ${width}px, ${reduced ? 'reduced' : 'normal'} motion`, async ({ page }) => {
      await page.setViewportSize({ width, height: 960 })
      await page.emulateMedia({ reducedMotion: reduced ? 'reduce' : 'no-preference' })
      await page.addInitScript(() => {
        const audit = { cls: 0 }
        ;(window as typeof window & { motionAudit: { cls: number } }).motionAudit = audit
        new PerformanceObserver(list => {
          for (const entry of list.getEntries()) {
            const shift = entry as PerformanceEntry & { hadRecentInput: boolean; value: number }
            if (!shift.hadRecentInput) audit.cls += shift.value
          }
        }).observe({ type: 'layout-shift', buffered: true })
      })
      const errors: string[] = []
      page.on('pageerror', error => errors.push(error.message))
      page.on('console', message => { if (message.type() === 'error') errors.push(message.text()) })
      await page.goto('/')
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Where Beautiful Journeys Begin')
      await expect(page.locator('main').getByRole('link', { name: 'Enquire Now', exact: true })).toBeVisible()
      await page.locator('.hero-photo img').evaluate(image => (image as HTMLImageElement).decode())
      const headerHeight = (await page.locator('.site-header').boundingBox())!.height
      await page.evaluate(() => window.scrollTo({ top: 1000, behavior: 'instant' }))
      await expect(page.locator('.site-header')).toHaveAttribute('data-scrolled', 'true')
      await expect(page.locator('.intro-copy')).toHaveCSS('opacity', '1')
      await expect(page.locator('[data-parallax="enabled"]')).toHaveCount(!reduced && width >= 1024 ? 1 : 0)
      if (!reduced && width >= 1024) {
        const offset = await page.locator('[data-parallax="enabled"]').evaluate(element => new DOMMatrixReadOnly(getComputedStyle(element).transform).m42)
        expect(Math.abs(offset)).toBeLessThanOrEqual(3.1)
      }
      // A completed reveal stays completed through ordinary scrolling.
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
      await page.evaluate(() => window.scrollTo({ top: 1000, behavior: 'instant' }))
      await expect(page.locator('.intro-copy')).toHaveCSS('opacity', '1')
      if (width < 1024) {
        await page.getByRole('button', { name: 'Open navigation' }).click()
        expect((await page.locator('.site-header').boundingBox())!.height).toBe(headerHeight)
        await page.keyboard.press('Escape')
        await expect(page.getByRole('button', { name: 'Open navigation' })).toBeFocused()
      }
      const savedY = await page.evaluate(() => window.scrollY)
      await navigate(page, 'About Us', width)
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('About Us')
      expect(await page.evaluate(() => window.scrollY)).toBeLessThan(2)
      expect(Number(await page.locator('.route-transition').evaluate(element => getComputedStyle(element).opacity))).toBeGreaterThanOrEqual(0.95)
      await page.goBack()
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Where Beautiful Journeys Begin')
      await expect.poll(async () => Math.abs(await page.evaluate(() => window.scrollY) - savedY)).toBeLessThan(5)
      await page.goForward()
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('About Us')
      await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(2)
      await navigate(page, 'Home', width)
      const trigger = page.getByRole('button', { name: /View photograph:/ }).first()
      await trigger.click()
      const dialog = page.getByRole('dialog', { name: 'Wedding gallery' })
      await expect(dialog).toBeVisible()
      await expect(page.getByRole('button', { name: 'Close gallery' })).toBeFocused()
      await page.keyboard.press('ArrowRight')
      await expect(dialog.getByText('2 / 6')).toBeVisible()
      await expect(dialog.getByRole('img')).toHaveCount(1)
      await page.keyboard.press('ArrowLeft')
      await expect(dialog.getByText('1 / 6')).toBeVisible()
      if (!reduced && (width === 390 || width === 1440)) {
        await dialog.getByRole('img').evaluate(image => (image as HTMLImageElement).decode())
        await expect(dialog.getByRole('img')).toHaveCSS('opacity', '1')
        await page.screenshot({ path: `artifacts/phase07-gallery-${width}-normal.png` })
      }
      await page.keyboard.press('Escape')
      await expect(dialog).not.toBeVisible()
      await expect(trigger).toBeFocused()
      expect(await page.evaluate(() => document.body.style.overflow)).not.toBe('hidden')
      await navigate(page, 'Contact Us', width)
      await page.getByLabel('Full Name', { exact: false }).focus()
      await page.getByLabel('Mobile Number', { exact: false }).fill('abc')
      await page.getByLabel('Enquiry Message', { exact: false }).focus()
      await expect(page.getByText('Enter a valid 10-digit Indian mobile number starting with 6–9, optionally prefixed with +91.')).toBeVisible()
      await expect(page.getByRole('button', { name: 'WhatsApp unavailable' })).toBeDisabled()
      await navigate(page, 'Services', width)
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Matrimony Services')
      await navigate(page, 'How It Works', width)
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('How It Works')
      if (reduced) {
        await expect(page.locator('.route-transition')).toHaveCSS('transform', 'none')
        await expect(page.locator('[data-parallax]')).toHaveCount(0)
        const cta = page.locator('.inner-page-cta .button')
        await cta.hover()
        await expect(cta).toHaveCSS('transform', 'none')
        expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior)).toBe('auto')
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
      const cls = await page.evaluate(() => (window as typeof window & { motionAudit: { cls: number } }).motionAudit.cls)
      expect(cls).toBeLessThan(0.05)
      test.info().annotations.push({ type: 'layout-shift', description: `Observed non-input CLS: ${cls.toFixed(4)}` })
      expect(errors).toEqual([])
    })
  }
}

test('reduced motion changes live and removes desktop parallax subscriptions', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 960 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  await expect(page.locator('[data-parallax="enabled"]')).toHaveCount(1)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(page.locator('[data-parallax="enabled"]')).toHaveCount(0)
  await page.setViewportSize({ width: 390, height: 960 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await expect(page.locator('[data-parallax="enabled"]')).toHaveCount(0)
})

test('fragment targets remain usable across routes and back navigation', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await page.getByRole('link', { name: 'Discover Apex Matrimony' }).click()
  await expect(page).toHaveURL(/#introduction$/)
  await expect.poll(() => page.locator('#introduction').evaluate(element => Math.abs(element.getBoundingClientRect().top - 100))).toBeLessThan(5)
  await page.locator('main').getByRole('link', { name: 'More About Apex' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('About Us')
  await page.goBack()
  await expect(page).toHaveURL(/#introduction$/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Where Beautiful Journeys Begin')
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(500)
})

test('gallery retains decoded photograph during an incoming image request', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  let releaseImage!: () => void
  const imageGate = new Promise<void>(resolve => { releaseImage = resolve })
  let incomingRequested = false
  await page.route('**/gallery-nauvari.webp', async route => {
    incomingRequested = true
    await imageGate
    await route.continue()
  })
  await page.goto('/')
  await page.getByRole('button', { name: /View photograph:/ }).first().click()
  const dialog = page.getByRole('dialog', { name: 'Wedding gallery' })
  await dialog.getByRole('img').evaluate(image => (image as HTMLImageElement).decode())
  await expect(dialog.getByRole('img')).toHaveCSS('opacity', '1')
  await page.keyboard.press('ArrowRight')
  await expect(dialog.getByText('2 / 6')).toBeVisible()
  await expect.poll(() => incomingRequested).toBe(true)
  await expect(page.locator('.gallery-dialog-image')).not.toHaveCSS('background-image', 'none')
  releaseImage()
  await dialog.getByRole('img').evaluate(image => (image as HTMLImageElement).decode())
  await expect(dialog.getByRole('img')).toHaveCSS('opacity', '1')
  await expect(page.locator('.gallery-dialog-image')).toHaveCSS('background-image', 'none')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.keyboard.press('ArrowRight')
  await expect(dialog.getByText('3 / 6')).toBeVisible()
  await expect(page.locator('.gallery-dialog-image')).toHaveCSS('background-image', 'none')
  await page.keyboard.press('Escape')
  await expect(dialog).not.toBeVisible()
})


