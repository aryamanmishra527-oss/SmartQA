import { test, expect } from '@playwright/test'

test.describe('SmartQA Dashboard', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to dashboard
    await page.goto('/')
  })

  test('should load dashboard', async ({ page }) => {
    // Check page title
    await expect(page).toHaveTitle(/SmartQA/)

    // Check header is present
    const header = page.locator('header')
    await expect(header).toBeVisible()

    // Check for main content
    const main = page.locator('main')
    await expect(main).toBeVisible()
  })

  test('should display dashboard heading', async ({ page }) => {
    const heading = page.locator('h1')
    await expect(heading).toContainText('SmartQA Dashboard')
  })
})
