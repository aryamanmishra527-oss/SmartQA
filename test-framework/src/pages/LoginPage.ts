import { Page, Locator } from '@playwright/test'
import { BasePage } from './BasePage'

/**
 * LoginPage - Page Object for Authentication
 *
 * Handles all interactions with the login page including:
 * - Entering credentials
 * - Submitting login form
 * - Handling errors
 * - Verifying page state
 */
export class LoginPage extends BasePage {
    // Locators
    readonly emailInput: Locator
    readonly passwordInput: Locator
    readonly loginButton: Locator
    readonly rememberMeCheckbox: Locator
    readonly forgotPasswordLink: Locator
    readonly errorMessage: Locator
    readonly successMessage: Locator
    readonly loginForm: Locator
    readonly pageHeading: Locator

    constructor(page: Page) {
        super(page)

        // Initialize locators
        this.emailInput = page.locator('input[type="email"]')
        this.passwordInput = page.locator('input[type="password"]')
        this.loginButton = page.locator('button:has-text("Login")')
        this.rememberMeCheckbox = page.locator('input[type="checkbox"]')
        this.forgotPasswordLink = page.locator('a:has-text("Forgot Password")')
        this.errorMessage = page.locator('[role="alert"]')
        this.successMessage = page.locator('.success-message')
        this.loginForm = page.locator('form')
        this.pageHeading = page.locator('h1')
    }

    /**
     * Navigate to login page
     */
    async goto(): Promise<void> {
        await super.goto('/login')
        await this.waitForElement(this.loginForm)
    }

    /**
     * Verify login page is displayed
     */
    async isDisplayed(): Promise<boolean> {
        return this.isVisible(this.loginForm)
    }

    /**
     * Get login page title
     */
    async getPageHeading(): Promise<string> {
        return this.getText(this.pageHeading)
    }

    /**
     * Perform login action
     * @param email - User email address
     * @param password - User password
     */
    async login(email: string, password: string): Promise<void> {
        await this.fill(this.emailInput, email)
        await this.fill(this.passwordInput, password)
        await this.click(this.loginButton)

        // Wait for navigation or success
        await this.page.waitForLoadState('networkidle')
    }

    /**
     * Login with valid credentials
     */
    async loginWithValidCredentials(email: string, password: string): Promise<void> {
        await this.login(email, password)

        // Verify successful login (adjust selector as needed)
        await this.page.waitForURL('**/dashboard')
    }

    /**
     * Attempt login and expect error
     */
    async loginExpectingError(email: string, password: string): Promise<void> {
        await this.login(email, password)

        // Wait for error message to appear
        await this.waitForElement(this.errorMessage)
    }

    /**
     * Enter email address
     */
    async enterEmail(email: string): Promise<void> {
        await this.fill(this.emailInput, email)
    }

    /**
     * Enter password
     */
    async enterPassword(password: string): Promise<void> {
        await this.fill(this.passwordInput, password)
    }

    /**
     * Click login button
     */
    async clickLoginButton(): Promise<void> {
        await this.click(this.loginButton)
    }

    /**
     * Toggle remember me checkbox
     */
    async toggleRememberMe(): Promise<void> {
        const isChecked = await this.isChecked(this.rememberMeCheckbox)
        if (!isChecked) {
            await this.check(this.rememberMeCheckbox)
        }
    }

    /**
     * Click forgot password link
     */
    async clickForgotPassword(): Promise<void> {
        await this.click(this.forgotPasswordLink)
    }

    /**
     * Get error message text
     */
    async getErrorMessage(): Promise<string> {
        return this.getText(this.errorMessage)
    }

    /**
     * Check if error message is displayed
     */
    async isErrorDisplayed(): Promise<boolean> {
        return this.isVisible(this.errorMessage)
    }

    /**
     * Get success message text
     */
    async getSuccessMessage(): Promise<string> {
        return this.getText(this.successMessage)
    }

    /**
     * Check if success message is displayed
     */
    async isSuccessDisplayed(): Promise<boolean> {
        return this.isVisible(this.successMessage)
    }

    /**
     * Verify email input is focused
     */
    async isEmailInputFocused(): Promise<boolean> {
        return this.page.evaluate(() => {
            return document.activeElement?.getAttribute('type') === 'email'
        })
    }

    /**
     * Clear login form
     */
    async clearForm(): Promise<void> {
        await this.emailInput.clear()
        await this.passwordInput.clear()
    }

    /**
     * Submit form using keyboard (Enter key)
     */
    async submitFormWithEnter(): Promise<void> {
        await this.passwordInput.press('Enter')
        await this.page.waitForLoadState('networkidle')
    }

    /**
     * Verify login button is enabled
     */
    async isLoginButtonEnabled(): Promise<boolean> {
        return this.isEnabled(this.loginButton)
    }

    /**
     * Verify login button is disabled
     */
    async isLoginButtonDisabled(): Promise<boolean> {
        return this.isDisabled(this.loginButton)
    }

    /**
     * Get login button text
     */
    async getLoginButtonText(): Promise<string> {
        return this.getText(this.loginButton)
    }

    /**
     * Perform complete login flow
     */
    async performCompleteLogin(email: string, password: string, expectSuccess: boolean = true): Promise<void> {
        await this.goto()
        await this.assertVisible(this.loginForm)
        await this.login(email, password)

        if (expectSuccess) {
            await this.page.waitForURL('**/dashboard', { timeout: 10000 })
        } else {
            await this.assertVisible(this.errorMessage)
        }
    }
}
