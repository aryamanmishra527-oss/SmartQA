import { chromium, firefox, webkit, Browser } from 'playwright'
import * as path from 'path'
import pino from 'pino'
import { TestResultModel } from '../models/TestResult.js'

const logger = pino()

export interface TestResult {
  id: string
  url: string
  status: 'pending' | 'running' | 'completed' | 'failed'
  startTime: string
  endTime?: string
  duration?: number
  summary: {
    overallScore: number
    status: 'healthy' | 'warning' | 'error'
    totalTests: number
    passedTests: number
    failedTests: number
  }
  performance: {
    loadTime: number
    firstPaint?: number
    firstContentfulPaint?: number
    responseTime: number
  }
  security: {
    https: boolean
    httpsStatus: string
    securityHeaders: Record<string, string | boolean>
    vulnerabilities: string[]
  }
  compatibility: {
    chromium: { passed: boolean; errors: string[] }
    firefox: { passed: boolean; errors: string[] }
    webkit: { passed: boolean; errors: string[] }
  }
  content: {
    imagesLoaded: number
    imagesFailed: number
    cssLoaded: boolean
    javascriptExecuted: boolean
    headings: number
    links: number
  }
  accessibility: {
    score: number
    issues: string[]
  }
  pageStructure: {
    hasTitle: boolean
    hasDescription: boolean
    hasViewport: boolean
    isResponsive: boolean
  }
  screenshots?: {
    chromium?: string
    firefox?: string
    webkit?: string
  }
  errors: string[]
}

export interface TestProgress {
  id: string
  type: 'progress' | 'test-complete' | 'error'
  progress: number
  currentTest?: string
  message?: string
  data?: TestResult
}

export class URLTester {
  private testResults: Map<string, TestResult> = new Map()
  private progressCallbacks: Map<string, (progress: TestProgress) => void> = new Map()

  /**
   * Register a callback for progress updates
   */
  onProgress(testId: string, callback: (progress: TestProgress) => void): void {
    this.progressCallbacks.set(testId, callback)
  }

  /**
   * Emit progress update
   */
  private emitProgress(testId: string, progress: Partial<TestProgress>): void {
    const callback = this.progressCallbacks.get(testId)
    if (callback) {
      callback({
        id: testId,
        type: 'progress',
        progress: 0,
        ...progress,
      })
    }
  }

  /**
   * Validate URL format
   */
  private validateURL(url: string): boolean {
    try {
      new URL(url)
      return true
    } catch {
      return false
    }
  }

  /**
   * Normalize URL to ensure it has protocol
   */
  private normalizeURL(url: string): string {
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      return `https://${url}`
    }
    return url
  }

  /**
   * Test a single page with Playwright
   */
  private async testPage(
    browser: Browser,
    url: string,
    browserName: string,
  ): Promise<{
    passed: boolean
    errors: string[]
    metrics: Record<string, unknown>
    screenshot?: string
  }> {
    const page = await browser.newPage()
    const errors: string[] = []
    const metrics: Record<string, unknown> = {}

    try {
      // Set viewport for mobile testing
      await page.setViewportSize({ width: 1280, height: 720 })

      // Capture performance metrics
      const startTime = Date.now()
      const response = await page.goto(url, {
        waitUntil: 'domcontentloaded',
        timeout: 30000,
      })
      const loadTime = Date.now() - startTime

      if (!response) {
        errors.push(`Failed to navigate to ${url}`)
        return { passed: false, errors, metrics: {} }
      }

      metrics.loadTime = loadTime
      metrics.responseStatus = response.status()
      metrics.responseOk = response.ok()

      // Test page title
      const title = await page.title()
      if (!title) {
        errors.push('Page has no title')
      }

      // Test for HTTPS
      const isHttps = url.startsWith('https://')
      metrics.isHttps = isHttps
      if (!isHttps) {
        errors.push('Page is not using HTTPS')
      }

      // Test HTML structure
      const bodyContent = await page.evaluate(() => document.body.innerHTML)
      if (!bodyContent || bodyContent.length === 0) {
        errors.push('Page body is empty')
      }

      // Test for interactive elements
      const interactiveElements = await page.evaluate(() => {
        const buttons = document.querySelectorAll('button').length
        const links = document.querySelectorAll('a').length
        const inputs = document.querySelectorAll('input').length
        return { buttons, links, inputs }
      })
      metrics.interactiveElements = interactiveElements

      // Test for images
      const imageData = await page.evaluate(() => {
        const images = Array.from(document.querySelectorAll('img'))
        return {
          total: images.length,
          visible: images.filter((img) => {
            const style = window.getComputedStyle(img)
            return style.display !== 'none' && style.visibility !== 'hidden'
          }).length,
        }
      })
      metrics.images = imageData

      // Test CSS and JavaScript
      const cssData = await page.evaluate(() => {
        const sheets = document.styleSheets.length
        return { styleSheets: sheets }
      })
      metrics.css = cssData

      // Check for common security headers (from response headers)
      const securityHeaders = {
        'content-security-policy': response.headers()['content-security-policy'] ? true : false,
        'x-content-type-options': response.headers()['x-content-type-options'] ? true : false,
        'x-frame-options': response.headers()['x-frame-options'] ? true : false,
        'x-xss-protection': response.headers()['x-xss-protection'] ? true : false,
      }
      metrics.securityHeaders = securityHeaders

      // Take screenshot
      const screenshotPath = path.join('/tmp', `screenshot-${browserName}-${Date.now()}.png`)
      try {
        await page.screenshot({ path: screenshotPath })
        metrics.screenshotPath = screenshotPath
      } catch (e) {
        logger.warn(`Failed to take screenshot: ${e}`)
      }

      return {
        passed: errors.length === 0,
        errors,
        metrics,
      }
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error during page testing'
      errors.push(errorMessage)
      return { passed: false, errors, metrics: {} }
    } finally {
      await page.close()
    }
  }

  /**
   * Run tests on a URL
   */
  async testURL(url: string, testId: string, browsers: string[] = ['chromium', 'firefox']): Promise<TestResult> {
    const normalizedUrl = this.normalizeURL(url)

    // Validate URL
    if (!this.validateURL(normalizedUrl)) {
      const result: TestResult = {
        id: testId,
        url: normalizedUrl,
        status: 'failed',
        startTime: new Date().toISOString(),
        endTime: new Date().toISOString(),
        summary: {
          overallScore: 0,
          status: 'error',
          totalTests: 1,
          passedTests: 0,
          failedTests: 1,
        },
        performance: {
          loadTime: 0,
          responseTime: 0,
        },
        security: {
          https: false,
          httpsStatus: 'Invalid URL format',
          securityHeaders: {},
          vulnerabilities: ['Invalid URL format provided'],
        },
        compatibility: {
          chromium: { passed: false, errors: ['Invalid URL'] },
          firefox: { passed: false, errors: ['Invalid URL'] },
          webkit: { passed: false, errors: ['Invalid URL'] },
        },
        content: {
          imagesLoaded: 0,
          imagesFailed: 0,
          cssLoaded: false,
          javascriptExecuted: false,
          headings: 0,
          links: 0,
        },
        accessibility: {
          score: 0,
          issues: [],
        },
        pageStructure: {
          hasTitle: false,
          hasDescription: false,
          hasViewport: false,
          isResponsive: false,
        },
        errors: ['Invalid URL format provided'],
      }
      return result
    }

    const startTime = new Date()
    this.emitProgress(testId, { progress: 10, currentTest: 'Initializing tests...' })

    const result: TestResult = {
      id: testId,
      url: normalizedUrl,
      status: 'running',
      startTime: startTime.toISOString(),
      summary: {
        overallScore: 0,
        status: 'warning',
        totalTests: 0,
        passedTests: 0,
        failedTests: 0,
      },
      performance: {
        loadTime: 0,
        responseTime: 0,
      },
      security: {
        https: normalizedUrl.startsWith('https'),
        httpsStatus: normalizedUrl.startsWith('https') ? 'Enabled' : 'Not enabled',
        securityHeaders: {},
        vulnerabilities: [],
      },
      compatibility: {
        chromium: { passed: false, errors: [] },
        firefox: { passed: false, errors: [] },
        webkit: { passed: false, errors: [] },
      },
      content: {
        imagesLoaded: 0,
        imagesFailed: 0,
        cssLoaded: false,
        javascriptExecuted: false,
        headings: 0,
        links: 0,
      },
      accessibility: {
        score: 50,
        issues: [],
      },
      pageStructure: {
        hasTitle: false,
        hasDescription: false,
        hasViewport: false,
        isResponsive: false,
      },
      errors: [],
      screenshots: {},
    }

    try {
      // Test each browser
      let passedCount = 0
      let totalCount = 0

      for (const browserName of browsers) {
        this.emitProgress(testId, {
          progress: 30 + passedCount * 20,
          currentTest: `Testing with ${browserName}...`,
        })

        let browserInstance: Browser | null = null
        try {
          // Launch browser
          switch (browserName.toLowerCase()) {
            case 'firefox':
              browserInstance = await firefox.launch()
              break
            case 'webkit':
              browserInstance = await webkit.launch()
              break
            case 'chromium':
            default:
              browserInstance = await chromium.launch()
              break
          }

          if (!browserInstance) {
            throw new Error(`Failed to launch ${browserName}`)
          }

          const testResult = await this.testPage(browserInstance, normalizedUrl, browserName)
          totalCount++

          if (testResult.passed) {
            passedCount++
          }

          // Store browser-specific results
          const browserKey = browserName.toLowerCase() as keyof typeof result.compatibility
          if (result.compatibility[browserKey]) {
            result.compatibility[browserKey].passed = testResult.passed
            result.compatibility[browserKey].errors = testResult.errors

            if (testResult.metrics && 'screenshotPath' in testResult.metrics && typeof testResult.metrics.screenshotPath === 'string') {
              if (result.screenshots) {
                result.screenshots[browserName.toLowerCase() as keyof typeof result.screenshots] = testResult.metrics.screenshotPath
              }
            }
          }

          // Update content metrics from first successful test
          if (testResult.passed && result.content.imagesLoaded === 0 && testResult.metrics) {
            const images = testResult.metrics.images as Record<string, number> | undefined
            const css = testResult.metrics.css as Record<string, number> | undefined
            const loadTime = testResult.metrics.loadTime as number | undefined
            const responseStatus = testResult.metrics.responseStatus as number | undefined

            result.content.imagesLoaded = images?.visible || 0
            result.content.cssLoaded = (css?.styleSheets || 0) > 0
            result.performance.loadTime = loadTime || 0
            result.performance.responseTime = responseStatus === 200 ? 200 : responseStatus || 0
          }
        } catch (error: unknown) {
          const errorMessage = error instanceof Error ? error.message : 'Unknown error during testing'
          logger.error(`Error testing with ${browserName}: ${errorMessage}`)
          result.errors.push(`${browserName}: ${errorMessage}`)
        } finally {
          if (browserInstance) {
            await browserInstance.close()
          }
        }
      }

      // Calculate overall score
      const overallScore = totalCount > 0 ? Math.round((passedCount / totalCount) * 100) : 0
      result.summary.totalTests = totalCount
      result.summary.passedTests = passedCount
      result.summary.failedTests = totalCount - passedCount
      result.summary.overallScore = overallScore
      result.summary.status = overallScore >= 80 ? 'healthy' : overallScore >= 50 ? 'warning' : 'error'

      result.status = 'completed'
      result.endTime = new Date().toISOString()
      result.duration = Date.now() - startTime.getTime()

      this.emitProgress(testId, {
        type: 'test-complete',
        progress: 100,
        data: result,
      })

      this.testResults.set(testId, result)
      // Save to MongoDB
      try {
        await TestResultModel.findOneAndUpdate(
          { id: testId },
          { $set: result },
          { upsert: true, new: true }
        )
      } catch (err) {
        logger.error(`Failed to persist test result to MongoDB: ${err}`)
      }
      return result
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error during testing'
      logger.error(`Error during URL test: ${errorMessage}`)

      result.status = 'failed'
      result.endTime = new Date().toISOString()
      result.duration = Date.now() - startTime.getTime()
      result.errors.push(errorMessage)
      result.summary.status = 'error'

      this.emitProgress(testId, {
        type: 'error',
        progress: 100,
        message: errorMessage,
      })

      this.testResults.set(testId, result)
      // Save to MongoDB
      try {
        await TestResultModel.findOneAndUpdate(
          { id: testId },
          { $set: result },
          { upsert: true, new: true }
        )
      } catch (err) {
        logger.error(`Failed to persist test result to MongoDB: ${err}`)
      }
      return result
    }
  }

  /**
   * Get test result
   */
  async getResult(testId: string): Promise<TestResult | undefined> {
    // Try in-memory first
    const memResult = this.testResults.get(testId)
    if (memResult) return memResult
    // Try MongoDB
    try {
      const dbResult = await TestResultModel.findOne({ id: testId }).lean()
      if (dbResult) {
        this.testResults.set(testId, dbResult as TestResult)
        return dbResult as TestResult
      }
    } catch (err) {
      logger.error(`Failed to load test result from MongoDB: ${err}`)
    }
    return undefined
  }

  /**
   * Get all results
   */
  getAllResults(): TestResult[] {
    return Array.from(this.testResults.values())
  }

  /**
   * Clear old results
   */
  clearOldResults(maxAge: number = 24 * 60 * 60 * 1000): void {
    const now = Date.now()
    for (const [id, result] of this.testResults.entries()) {
      const resultTime = new Date(result.startTime).getTime()
      if (now - resultTime > maxAge) {
        this.testResults.delete(id)
      }
    }
  }
}

// Export singleton instance
export const urlTester = new URLTester()
