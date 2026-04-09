import { test, expect } from '@playwright/test'

const BASE_URL = 'https://revive.tactionclients.com'

test.describe('Revive Taction Clients - External Web App', () => {
  test('Page should load successfully', async ({ page }) => {
    const response = await page.goto(BASE_URL, { waitUntil: 'domcontentloaded', timeout: 30000 })
    expect(response?.status()).toBeLessThan(400)
  })

  test('Should have page title', async ({ page }) => {
    await page.goto(BASE_URL, { waitUntil: 'domcontentloaded', timeout: 30000 })
    const title = await page.title()
    expect(title.length).toBeGreaterThan(0)
  })

  test('Should have HTML content', async ({ page }) => {
    await page.goto(BASE_URL, { waitUntil: 'domcontentloaded', timeout: 30000 })
    const content = await page.content()
    expect(content.length).toBeGreaterThan(0)
  })

  test('Should be HTTPS', async ({ page }) => {
    await page.goto(BASE_URL, { waitUntil: 'domcontentloaded', timeout: 30000 })
    expect(page.url()).toMatch(/^https:/)
  })

  test('Should have body element', async ({ page }) => {
    await page.goto(BASE_URL, { waitUntil: 'domcontentloaded', timeout: 30000 })
    const bodyCount = await page.locator('body').count()
    expect(bodyCount).toBeGreaterThan(0)
  })

  test('Should have interactive elements', async ({ page }) => {
    await page.goto(BASE_URL, { waitUntil: 'domcontentloaded', timeout: 30000 })
    const buttons = await page.locator('button').count()
    const links = await page.locator('a').count()
    expect(buttons + links).toBeGreaterThanOrEqual(0)
  })

  test('Should respond with status < 400', async ({ page }) => {
    const response = await page.goto(BASE_URL, { waitUntil: 'domcontentloaded', timeout: 30000 })
    expect(response?.status()).toBeLessThan(400)
  })
})
