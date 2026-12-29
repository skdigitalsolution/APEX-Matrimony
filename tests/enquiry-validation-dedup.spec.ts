import { test, expect } from '@playwright/test'
import { biodataDefaults, biodataSchema, today } from '../src/data/biodata'
import { mr } from '../src/i18n/mr'

test('empty required fields have one required error per field', () => {
  const result = biodataSchema.safeParse(biodataDefaults)
  expect(result.success).toBe(false)
  if (result.success) return
  for (const field of ['fullName', 'casteId', 'subCasteId', 'mobile', 'dob', 'declarationDate']) {
    const issues = result.error.issues.filter(issue => issue.path[0] === field)
    expect(issues.map(issue => issue.message)).toEqual(['This field is required.'])
  }
})

for (const language of ['en', 'mr'] as const) {
  test(`validation summary stays unique and clears across seven steps (${language})`, async ({ page }) => {
    await page.goto('/enquiry')
    await page.locator(`.language-switcher button[lang="${language}"]`).click()
    const t = (text: string) => language === 'mr' ? mr[text] ?? text : text
    const next = () => page.locator('.biodata-actions button[type="submit"]').click()
    const summary = page.locator('.biodata-validation-summary')
    const rows = (field: string) => summary.locator('li:visible').filter({ hasText: new RegExp(`^${t(field)}:`) })
    await next()
    for (const field of ['Full Name', 'Caste', 'Sub-Caste', 'Mobile Number']) {
      await expect(rows(field)).toHaveCount(1)
      await expect(rows(field)).toContainText(t('This field is required.'))
    }
    await page.locator('#biodata-fullName').fill('A')
    await page.locator('#biodata-fullName').blur()
    await expect(rows('Full Name')).toHaveCount(1)
    await expect(rows('Full Name')).toContainText(t('Enter your full name, between 2 and 100 characters.'))
    await page.locator('#biodata-fullName').fill('Test Applicant')
    await page.locator('#biodata-fullName').blur()
    await expect(rows('Full Name')).toHaveCount(0)
    await page.locator('#biodata-applicant').selectOption('Bride')
    await page.locator('#biodata-casteId').click()
    await page.getByRole('option', { name: language === 'mr' ? 'मराठा' : 'Maratha', exact: true }).click()
    await page.locator('#biodata-subCasteId').click()
    await page.getByRole('option', { name: language === 'mr' ? '९६ कुळी मराठा' : '96 Kuli Maratha', exact: true }).click()
    await page.locator('#biodata-location').fill('Thane')
    await page.locator('#biodata-mobile').fill('123')
    await page.locator('#biodata-mobile').blur()
    await expect(rows('Mobile Number')).toHaveCount(1)
    await expect(rows('Mobile Number')).not.toContainText(t('This field is required.'))
    await page.locator('#biodata-mobile').fill('9876543210')
    await page.locator('#biodata-mobile').blur()
    await expect(rows('Mobile Number')).toHaveCount(0)
    await next()
    await next()
    await expect(rows('Marital status')).toHaveCount(1)
    await page.locator('#biodata-maritalStatus').selectOption('First Marriage')
    await next()
    await next()
    await expect(rows('Date of Birth')).toHaveCount(1)
    await expect(rows('Date of Birth')).toContainText(t('This field is required.'))
    await page.locator('#biodata-dob').fill('1995-01-01')
    await next()
    await next()
    await next()
    await expect(rows('Occupation type')).toHaveCount(1)
    await page.locator('#biodata-occupation').selectOption('Other')
    await next()
    await next()
    await next()
    for (const field of ['Date', 'Full Name of Person Filling the Form', 'Relationship with Applicant']) {
      await expect(rows(field)).toHaveCount(1)
      await expect(rows(field)).toContainText(t('This field is required.'))
    }
    await page.locator('#biodata-declarationDate').fill(today())
    await page.locator('#biodata-formFilledBy').fill('Test Applicant')
    await page.locator('#biodata-relationship').selectOption('Self')
    await page.locator('input[name="declaration"]').check()
    await next()
    await expect(page.locator('.biodata-preview')).toBeVisible()
    await page.locator('.biodata-actions button').first().click()
    await expect(summary).toHaveCount(0)
    await next()
    await expect(page.locator('.biodata-preview')).toBeVisible()
  })
}
