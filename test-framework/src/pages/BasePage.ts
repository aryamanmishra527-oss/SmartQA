import { Page, Locator, expect } from '@playwright/test'

/**
 * BasePage - Foundation class for all Page Objects
 *
 * Provides common functionality for page interaction:
 * - Navigation
 * - Element interaction (click, fill, etc.)
 * - Waiting strategies
 * - Screenshots and videos
 * - Logging
 *
 * Usage:
 * export class MyPage extends BasePage {
 *   constructor(page: Page) {
 *     super(page)
 *   }
 *
 *   myElement = this.page.locator('selector')
 *
 *   async myAction() {
 *     await this.click(this.myElement)
 *   }
 * }
 */
export class BasePage {
    readonly page: Page
    readonly baseURL: string

    constructor(page: Page) {
        this.page = page
        this.baseURL = process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:5173'
    }

    /**
     * Navigation Methods
     */

    /**
     * Navigate to a specific URL
     * @param path - Relative path (e.g., '/dashboard') or full URL
     */
    async goto(path: string = ''): Promise<void> {
        const url = path.startsWith('http') ? path : `${this.baseURL}${path}`
        await this.page.goto(url, { waitUntil: 'networkidle' })
    }

    /**
     * Navigate back in browser history
     */
    async goBack(): Promise<void> {
        await this.page.goBack()
    }

    /**
     * Navigate forward in browser history
     */
    async goForward(): Promise<void> {
        await this.page.goForward()
    }

    /**
     * Reload the current page
     */
    async reload(): Promise<void> {
        await this.page.reload()
    }

    /**
     * Get current URL
     */
    getCurrentURL(): string {
        return this.page.url()
    }

    /**
     * Get page title
     */
    async getPageTitle(): Promise<string> {
        return this.page.title()
    }

    /**
     * Element Interaction Methods
     */

    /**
     * Click an element
     */
    async click(locator: Locator | string): Promise<void> {
        const element = typeof locator === 'string' ? this.page.locator(locator) : locator
        await element.click()
    }

    /**
     * Double-click an element
     */
    async doubleClick(locator: Locator | string): Promise<void> {
        const element = typeof locator === 'string' ? this.page.locator(locator) : locator
        await element.dblclick()
    }

    /**
     * Right-click (context menu)
     */
    async rightClick(locator: Locator | string): Promise<void> {
        const element = typeof locator === 'string' ? this.page.locator(locator) : locator
        await element.click({ button: 'right' })
    }

    /**
     * Fill text input with value (clears existing text first)
     */
    async fill(locator: Locator | string, value: string): Promise<void> {
        const element = typeof locator === 'string' ? this.page.locator(locator) : locator
        await element.fill(value)
    }

    /**
     * Type text character by character (useful for fields with special handling)
     */
    async type(locator: Locator | string, text: string): Promise<void> {
        const element = typeof locator === 'string' ? this.page.locator(locator) : locator
        await element.type(text)
    }

    /**
     * Select option from dropdown by value
     */
    async selectOption(locator: Locator | string, value: string): Promise<void> {
        const element = typeof locator === 'string' ? this.page.locator(locator) : locator
        await element.selectOption(value)
    }

    /**
     * Check a checkbox
     */
    async check(locator: Locator | string): Promise<void> {
        const element = typeof locator === 'string' ? this.page.locator(locator) : locator
        await element.check()
    }

    /**
     * Uncheck a checkbox
     */
    async uncheck(locator: Locator | string): Promise<void> {
        const element = typeof locator === 'string' ? this.page.locator(locator) : locator
        await element.uncheck()
    }

    /**
     * Get text content of element
     */
    async getText(locator: Locator | string): Promise<string> {
        const element = typeof locator === 'string' ? this.page.locator(locator) : locator
        return (await element.textContent()) ?? ''
    }

    /**
     * Get input value
     */
    async getInputValue(locator: Locator | string): Promise<string | null> {
        const element = typeof locator === 'string' ? this.page.locator(locator) : locator
        return element.inputValue()
    }

    /**
     * Get element attribute
     */
    async getAttribute(locator: Locator | string, attribute: string): Promise<string | null> {
        const element = typeof locator === 'string' ? this.page.locator(locator) : locator
        return element.getAttribute(attribute)
    }

    /**
     * Scroll element into view
     */
    async scrollIntoView(locator: Locator | string): Promise<void> {
        const element = typeof locator === 'string' ? this.page.locator(locator) : locator
        await element.scrollIntoViewIfNeeded()
    }

    /**
     * Hover over element
     */
    async hover(locator: Locator | string): Promise<void> {
        const element = typeof locator === 'string' ? this.page.locator(locator) : locator
        await element.hover()
    }

    /**
     * Press keyboard key
     */
    async press(key: string): Promise<void> {
        await this.page.press('body', key)
    }

    /**
     * Waiting Strategies
     */

    /**
     * Wait for element to be visible
     * @param locator - Element to wait for
     * @param timeout - Maximum wait time in ms
     */
    async waitForElement(
        locator: Locator | string,
        timeout: number = 5000
    ): Promise<Locator> {
        const element = typeof locator === 'string' ? this.page.locator(locator) : locator
        await element.waitFor({ state: 'visible', timeout })
        return element
    }

    /**
     * Wait for element to be hidden
     */
    async waitForElementHidden(
        locator: Locator | string,
        timeout: number = 5000
    ): Promise<void> {
        const element = typeof locator === 'string' ? this.page.locator(locator) : locator
        await element.waitFor({ state: 'hidden', timeout })
    }

    /**
     * Wait for element to be detached from DOM
     */
    async waitForElementDetached(
        locator: Locator | string,
        timeout: number = 5000
    ): Promise<void> {
        const element = typeof locator === 'string' ? this.page.locator(locator) : locator
        await element.waitFor({ state: 'detached', timeout })
    }

    /**
     * Wait for navigation
     */
    async waitForNavigation(timeout: number = 5000): Promise<void> {
        await this.page.waitForNavigation({ timeout, waitUntil: 'networkidle' })
    }

    /**
     * Wait for URL to match pattern
     */
    async waitForURL(urlPattern: string | RegExp, timeout: number = 5000): Promise<void> {
        await this.page.waitForURL(urlPattern, { timeout })
    }

    /**
     * Wait for function to return true
     */
    async waitForFunction(
        condition: () => boolean | Promise<boolean>,
        timeout: number = 5000
    ): Promise<void> {
        const startTime = Date.now()
        while (Date.now() - startTime < timeout) {
            if (await condition()) {
                return
            }
            await this.page.waitForTimeout(100)
        }
        throw new Error(`Timeout waiting for condition after ${timeout}ms`)
    }

    /**
     * Visibility Checks
     */

    /**
     * Check if element is visible
     */
    async isVisible(locator: Locator | string): Promise<boolean> {
        const element = typeof locator === 'string' ? this.page.locator(locator) : locator
        return element.isVisible()
    }

    /**
     * Check if element is hidden
     */
    async isHidden(locator: Locator | string): Promise<boolean> {
        const element = typeof locator === 'string' ? this.page.locator(locator) : locator
        return element.isHidden()
    }

    /**
     * Check if element is enabled
     */
    async isEnabled(locator: Locator | string): Promise<boolean> {
        const element = typeof locator === 'string' ? this.page.locator(locator) : locator
        return element.isEnabled()
    }

    /**
     * Check if element is disabled
     */
    async isDisabled(locator: Locator | string): Promise<boolean> {
        const element = typeof locator === 'string' ? this.page.locator(locator) : locator
        return element.isDisabled()
    }

    /**
     * Check if element is checked (for checkboxes/radios)
     */
    async isChecked(locator: Locator | string): Promise<boolean> {
        const element = typeof locator === 'string' ? this.page.locator(locator) : locator
        return element.isChecked()
    }

    /**
     * Count elements matching locator
     */
    async countElements(locator: Locator | string): Promise<number> {
        const elements = typeof locator === 'string' ? this.page.locator(locator) : locator
        return elements.count()
    }

    /**
     * Assertion Methods
     */

    /**
     * Assert element is visible
     */
    async assertVisible(locator: Locator | string, _message?: string): Promise<void> {
        const element = typeof locator === 'string' ? this.page.locator(locator) : locator
        await expect(element).toBeVisible()
    }

    /**
     * Assert element is hidden
     */
    async assertHidden(locator: Locator | string): Promise<void> {
        const element = typeof locator === 'string' ? this.page.locator(locator) : locator
        await expect(element).toBeHidden()
    }

    /**
     * Assert element contains text
     */
    async assertContainsText(
        locator: Locator | string,
        text: string | RegExp
    ): Promise<void> {
        const element = typeof locator === 'string' ? this.page.locator(locator) : locator
        await expect(element).toContainText(text)
    }

    /**
     * Assert element has exact text
     */
    async assertHasText(locator: Locator | string, text: string): Promise<void> {
        const element = typeof locator === 'string' ? this.page.locator(locator) : locator
        await expect(element).toHaveText(text)
    }

    /**
     * Assert element has attribute value
     */
    async assertHasAttribute(
        locator: Locator | string,
        attribute: string,
        value: string
    ): Promise<void> {
        const element = typeof locator === 'string' ? this.page.locator(locator) : locator
        await expect(element).toHaveAttribute(attribute, value)
    }

    /**
     * Assert element has class
     */
    async assertHasClass(locator: Locator | string, className: string): Promise<void> {
        const element = typeof locator === 'string' ? this.page.locator(locator) : locator
        await expect(element).toHaveClass(new RegExp(className))
    }

    /**
     * Screenshot & Recording Methods
     */

    /**
     * Take screenshot of entire page
     * @param name - Screenshot name/path
     */
    async takeScreenshot(name: string): Promise<Buffer> {
        return this.page.screenshot({ path: `test-results/screenshots/${name}.png` })
    }

    /**
     * Take screenshot of specific element
     */
    async takeElementScreenshot(locator: Locator | string, name: string): Promise<Buffer> {
        const element = typeof locator === 'string' ? this.page.locator(locator) : locator
        return element.screenshot({ path: `test-results/screenshots/${name}.png` })
    }

    /**
     * Get video path if recording
     */
    getVideoPath(): string | null {
        const video = this.page.video()
        if (!video) {
            return null
        }
        try {
            return String(video.path())
        } catch {
            return null
        }
    }

    /**
     * Utility Methods
     */

    /**
     * Get locator
     */
    getLocator(selector: string): Locator {
        return this.page.locator(selector)
    }

    /**
     * Get all text from page
     */
    async getPageText(): Promise<string> {
        const text = await this.page.textContent('body')
        return text ?? ''
    }

    /**
     * Execute JavaScript in page context
     */
    async executeScript<T>(script: string | (() => T), args?: unknown[]): Promise<T> {
        return this.page.evaluate(script, args)
    }

    /**
     * Close current page
     */
    async close(): Promise<void> {
        await this.page.close()
    }

    /**
     * Get browser context
     */
    getBrowserContext() {
        return this.page.context()
    }

    /**
     * Accept browser alert/dialog
     */
    async acceptAlert(): Promise<void> {
        this.page.once('dialog', (dialog) => dialog.accept())
    }

    /**
     * Dismiss browser alert/dialog
     */
    async dismissAlert(): Promise<void> {
        this.page.once('dialog', (dialog) => dialog.dismiss())
    }

    /**
     * Wait for timeout
     */
    async wait(ms: number): Promise<void> {
        await this.page.waitForTimeout(ms)
    }
}
