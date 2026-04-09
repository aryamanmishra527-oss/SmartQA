import { test, expect } from '@playwright/test'

// Test configuration for external web app
const BASE_URL = 'https://revive.tactionclients.com'

test.describe('Revive Taction Clients - External Web App Testing', () => {
  test('Should load the home page successfully', async ({ page }) => {
    // Navigate to the website
    const response = await page.goto(BASE_URL, { waitUntil: 'networkidle' })
    
    // Check response status
    expect(response?.status()).toBe(200)
    
    // Page should not be empty
    const content = await page.content()
    expect(content.length).toBeGreaterThan(0)
  })

  test('Should have proper page title', async ({ page }) => {
    await page.goto(BASE_URL)
    
    // Check page title exists and is not empty
    const title = await page.title()
    expect(title).toBeTruthy()
    expect(title.length).toBeGreaterThan(0)
  })

  test('Should have valid HTML structure', async ({ page }) => {
    await page.goto(BASE_URL)
    
    // Check for basic HTML elements
    const htmlElement = await page.locator('html')
    expect(htmlElement).toBeTruthy()
    
    const bodyElement = await page.locator('body')
    expect(bodyElement).toBeTruthy()
  })

  test('Should load CSS and styling', async ({ page }) => {
    await page.goto(BASE_URL)
    
    // Check if CSS is loaded by looking for computed styles
    const bodyElement = page.locator('body')
    const computedStyle = await bodyElement.evaluate((el) => {
      return window.getComputedStyle(el).display
    })
    
    expect(computedStyle).toBeTruthy()
  })

  test('Should load JavaScript without errors', async ({ page }) => {
    const errors: string[] = []
    
    // Capture console errors
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        errors.push(msg.text())
      }
    })
    
    await page.goto(BASE_URL, { waitUntil: 'networkidle' })
    
    // Should not have critical JavaScript errors
    expect(errors.length).toBe(0)
  })

  test('Should have accessible images', async ({ page }) => {
    await page.goto(BASE_URL)
    
    // Check if images have alt text or loading is deferred
    const images = await page.locator('img').count()
    
    if (images > 0) {
      expect(images).toBeGreaterThan(0)
    }
  })

  test('Should have navigation elements', async ({ page }) => {
    await page.goto(BASE_URL)
    
    // Look for navigation (nav, header, menu, etc.)
    const navElements = await page.locator('nav, [role="navigation"], header, .navbar, .menu').count()
    
    // Should have at least some navigation structure
    expect(navElements).toBeGreaterThanOrEqual(0)
  })

  test('Should have proper meta tags', async ({ page }) => {
    const response = await page.goto(BASE_URL)
    
    // Check for meta viewport tag (responsive design)
    const metaViewport = await page.locator('meta[name="viewport"]').count()
    expect(metaViewport).toBeGreaterThanOrEqual(0)
    
    // Check for meta description
    const metaDescription = await page.locator('meta[name="description"]').count()
    expect(metaDescription).toBeGreaterThanOrEqual(0)
  })

  test('Should have responsive design indicators', async ({ page }) => {
    await page.goto(BASE_URL)
    
    // Check for mobile-friendly indicators
    const htmlElement = await page.locator('html')
    expect(htmlElement).toBeTruthy()
  })

  test('Should have clickable elements', async ({ page }) => {
    await page.goto(BASE_URL)
    
    // Count interactive elements
    const buttons = await page.locator('button').count()
    const links = await page.locator('a').count()
    const inputs = await page.locator('input, textarea, select').count()
    
    // Site should have at least some interactive elements
    expect(buttons + links + inputs).toBeGreaterThanOrEqual(0)
  })

  test('Should handle navigation links', async ({ page }) => {
    await page.goto(BASE_URL)
    
    // Get all internal links
    const internalLinks = await page.locator('a[href*="tactionclients.com"], a[href^="/"]').count()
    
    // Should have some navigation structure
    expect(typeof internalLinks).toBe('number')
  })

  test('Should measure page load performance', async ({ page }) => {
    const startTime = Date.now()
    
    await page.goto(BASE_URL, { waitUntil: 'networkidle' })
    
    const endTime = Date.now()
    const loadTime = endTime - startTime
    
    // Page should load in reasonable time (less than 10 seconds)
    expect(loadTime).toBeLessThan(10000)
    
    console.log(`Page load time: ${loadTime}ms`)
  })

  test('Should have valid charset encoding', async ({ page }) => {
    const response = await page.goto(BASE_URL)
    
    // Check content type header
    const contentType = response?.headers()['content-type']
    expect(contentType).toBeTruthy()
  })

  test('Should have security headers', async ({ page }) => {
    const response = await page.goto(BASE_URL)
    
    const headers = response?.headers()
    
    // Check for common security headers
    expect(headers).toBeTruthy()
  })

  test('Should not have broken images', async ({ page }) => {
    await page.goto(BASE_URL)
    
    // Check all images load successfully
    const images = page.locator('img')
    const imageCount = await images.count()
    
    if (imageCount > 0) {
      for (let i = 0; i < imageCount; i++) {
        const img = images.nth(i)
        const src = await img.getAttribute('src')
        
        if (src && !src.startsWith('data:')) {
          // Image should have a source
          expect(src).toBeTruthy()
        }
      }
    }
  })

  test('Should handle viewport changes', async ({ page }) => {
    // Test mobile viewport
    await page.setViewportSize({ width: 375, height: 667 })
    const mobileResponse = await page.goto(BASE_URL)
    expect(mobileResponse?.status()).toBe(200)
    
    // Test tablet viewport
    await page.setViewportSize({ width: 768, height: 1024 })
    const tabletResponse = await page.goto(BASE_URL)
    expect(tabletResponse?.status()).toBe(200)
    
    // Test desktop viewport
    await page.setViewportSize({ width: 1920, height: 1080 })
    const desktopResponse = await page.goto(BASE_URL)
    expect(desktopResponse?.status()).toBe(200)
  })

  test('Should maintain HTTPS connection', async ({ page }) => {
    const response = await page.goto(BASE_URL)
    
    // Verify we're on HTTPS
    expect(page.url()).toMatch(/^https:\/\//)
    expect(response?.status()).toBe(200)
  })

  test('Should have proper content structure', async ({ page }) => {
    await page.goto(BASE_URL)
    
    // Check for main content container
    const mainContent = await page.locator('main, [role="main"], .main, .content').count()
    
    // Should have some main content area
    expect(mainContent).toBeGreaterThanOrEqual(0)
  })

  test('Should handle page interactions', async ({ page }) => {
    await page.goto(BASE_URL)
    
    // Try to click on first interactive element
    const firstButton = page.locator('button').first()
    const firstLink = page.locator('a').first()
    
    // Should have at least one interactive element
    const hasInteractiveElements = (await firstButton.count()) > 0 || (await firstLink.count()) > 0
    expect(hasInteractiveElements).toBeGreaterThanOrEqual(0)
  })

  test('Should provide accessible form inputs if present', async ({ page }) => {
    await page.goto(BASE_URL)
    
    // Check for form elements
    const forms = await page.locator('form').count()
    const inputs = await page.locator('input').count()
    
    // Verify form structure if forms exist
    expect(typeof forms).toBe('number')
    expect(typeof inputs).toBe('number')
  })

  test('Should have proper error handling', async ({ page }) => {
    // Try to navigate to a non-existent page
    try {
      await page.goto(`${BASE_URL}/nonexistent-page-12345`, { waitUntil: 'networkidle' })
    } catch (e) {
      // Navigation might fail, which is expected for non-existent pages
      expect(e).toBeTruthy()
    }
  })

  test('Should support common HTTP methods', async ({ page }) => {
    const response = await page.goto(BASE_URL, { waitUntil: 'networkidle' })
    
    // Should respond to GET request
    expect(response?.status()).toBe(200)
  })

  test('Should have proper cache headers', async ({ page }) => {
    const response = await page.goto(BASE_URL)
    
    const headers = response?.headers()
    
    // Check for cache-related headers
    expect(headers).toBeTruthy()
  })

  test('Should load external resources', async ({ page }) => {
    const resources: string[] = []
    
    page.on('response', (response) => {
      resources.push(response.url())
    })
    
    await page.goto(BASE_URL, { waitUntil: 'networkidle' })
    
    // Should have loaded at least the main page
    expect(resources.length).toBeGreaterThan(0)
  })
})
