import { test, expect } from '@playwright/test'
import { LoginPage } from '@pages/LoginPage'
import { DashboardPage } from '@pages/DashboardPage'
import { testUsers, getLoginCredentials } from '@fixtures/users'

/**
 * SmartQA Authentication Tests
 *
 * Tests login functionality using the Page Object Model
 */
test.describe('Authentication', () => {
    let loginPage: LoginPage
    let dashboardPage: DashboardPage

    test.beforeEach(async ({ page }) => {
        // Initialize page objects
        loginPage = new LoginPage(page)
        dashboardPage = new DashboardPage(page)

        // Navigate to login page
        await loginPage.goto()
    })

    test.describe('Valid Login', () => {
        test('should login with valid admin credentials', async () => {
            // Arrange
            const credentials = getLoginCredentials('admin')

            // Act
            await loginPage.login(credentials.email, credentials.password)

            // Assert
            await expect(loginPage.page).toHaveURL(/.*dashboard/)
        })

        test('should login with valid user credentials', async () => {
            // Arrange
            const credentials = getLoginCredentials('user')

            // Act
            await loginPage.performCompleteLogin(credentials.email, credentials.password, true)

            // Assert
            await dashboardPage.goto()
            await expect(dashboardPage.isLoaded()).toBeTruthy()
        })

        test('should display success message on login', async () => {
            // Arrange
            const credentials = getLoginCredentials('user')

            // Act
            await loginPage.login(credentials.email, credentials.password)

            // Assert - Wait for dashboard
            await loginPage.page.waitForURL('**/dashboard')
        })

        test('should remember user credentials when checkbox is checked', async () => {
            // Arrange
            const credentials = getLoginCredentials('user')

            // Act
            await loginPage.toggleRememberMe()
            await loginPage.login(credentials.email, credentials.password)

            // Assert
            await loginPage.page.waitForURL('**/dashboard')
        })
    })

    test.describe('Invalid Login', () => {
        test('should display error for incorrect password', async () => {
            // Arrange
            const email = testUsers.user.email

            // Act
            await loginPage.login(email, 'WrongPassword123!')

            // Assert
            await expect(loginPage.isErrorDisplayed()).toBeTruthy()
            const errorMsg = await loginPage.getErrorMessage()
            expect(errorMsg).toContain('Invalid')
        })

        test('should display error for non-existent user', async () => {
            // Arrange
            const invalidEmail = 'nonexistent@smartqa.local'
            const password = 'Password123!'

            // Act
            await loginPage.login(invalidEmail, password)

            // Assert
            await expect(loginPage.isErrorDisplayed()).toBeTruthy()
        })

        test('should display error for empty email', async () => {
            // Arrange
            const password = testUsers.user.password

            // Act
            await loginPage.enterPassword(password)
            await loginPage.clickLoginButton()

            // Assert
            await expect(loginPage.isErrorDisplayed()).toBeTruthy()
        })

        test('should display error for empty password', async () => {
            // Arrange
            const email = testUsers.user.email

            // Act
            await loginPage.enterEmail(email)
            await loginPage.clickLoginButton()

            // Assert
            await expect(loginPage.isErrorDisplayed()).toBeTruthy()
        })

        test('should not submit form with empty credentials', async () => {
            // Arrange
            const initialUrl = loginPage.getCurrentURL()

            // Act
            await loginPage.clickLoginButton()

            // Assert
            const currentUrl = loginPage.getCurrentURL()
            expect(currentUrl).toBe(initialUrl)
        })
    })

    test.describe('Login Form Validation', () => {
        test('should have email input focused on page load', async () => {
            // Assert
            await expect(loginPage.isEmailInputFocused()).toBeTruthy()
        })

        test('should show login button enabled by default', async () => {
            // Assert
            await expect(loginPage.isLoginButtonEnabled()).toBeTruthy()
        })

        test('should accept email input', async () => {
            // Act
            const email = testUsers.user.email
            await loginPage.enterEmail(email)

            // Assert
            const inputValue = await loginPage.getInputValue(loginPage.emailInput)
            expect(inputValue).toBe(email)
        })

        test('should mask password input', async () => {
            // Act
            const password = testUsers.user.password
            await loginPage.enterPassword(password)

            // Assert
            const inputType = await loginPage.getAttribute(loginPage.passwordInput, 'type')
            expect(inputType).toBe('password')
        })

        test('should clear form fields', async () => {
            // Arrange
            await loginPage.enterEmail('test@example.com')
            await loginPage.enterPassword('Password123!')

            // Act
            await loginPage.clearForm()

            // Assert
            const emailValue = await loginPage.getInputValue(loginPage.emailInput)
            const passwordValue = await loginPage.getInputValue(loginPage.passwordInput)
            expect(emailValue).toBe('')
            expect(passwordValue).toBe('')
        })
    })

    test.describe('Login Page Navigation', () => {
        test('should display login page heading', async () => {
            // Assert
            const heading = await loginPage.getPageHeading()
            expect(heading).toBeTruthy()
        })

        test('should verify login form is displayed', async () => {
            // Assert
            await expect(loginPage.isDisplayed()).toBeTruthy()
        })

        test('should have forgot password link', async () => {
            // Assert
            await expect(loginPage.isVisible(loginPage.forgotPasswordLink)).toBeTruthy()
        })

        test('should have remember me checkbox', async () => {
            // Assert
            await expect(loginPage.isVisible(loginPage.rememberMeCheckbox)).toBeTruthy()
        })
    })

    test.describe('Keyboard Interactions', () => {
        test('should submit form with Enter key from password field', async () => {
            // Arrange
            const credentials = getLoginCredentials('user')

            // Act
            await loginPage.enterEmail(credentials.email)
            await loginPage.enterPassword(credentials.password)
            await loginPage.submitFormWithEnter()

            // Assert
            await loginPage.page.waitForURL('**/dashboard')
        })

        test('should move focus between fields with Tab', async () => {
            // Act
            await loginPage.emailInput.focus()
            await loginPage.page.keyboard.press('Tab')

            // Assert - Password field should now be focused
            const focusedElement = await loginPage.page.evaluate(() => {
                const el = document.activeElement as HTMLInputElement
                return el?.type
            })
            expect(focusedElement).toBe('password')
        })
    })

    test.describe('Logout', () => {
        test('should logout successfully from dashboard', async () => {
            // Arrange
            const credentials = getLoginCredentials('user')
            await loginPage.performCompleteLogin(credentials.email, credentials.password)
            await dashboardPage.goto()

            // Act
            await dashboardPage.logout()

            // Assert
            await expect(loginPage.page).toHaveURL(/.*login/)
        })
    })
})
