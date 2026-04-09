# Phase 2 Quick Reference Guide

## 🎯 Using the Page Object Model

### Creating a New Page Object

```typescript
import { BasePage } from './BasePage';
import { Page, Locator } from '@playwright/test';

export class MyNewPage extends BasePage {
  // Define locators as private properties
  private readonly pageTitle = this.page.locator('h1[data-testid="title"]');
  private readonly submitButton = this.page.locator('button[type="submit"]');
  private readonly successMessage = this.page.locator('.success-message');

  // Constructor
  constructor(page: Page) {
    super(page);
  }

  // Public methods for test interaction
  async performAction() {
    await this.click(this.submitButton);
    await this.waitForElement(this.successMessage);
  }

  async getTitle(): Promise<string> {
    return await this.getElementText(this.pageTitle);
  }
}
```

---

## 🔍 Key BasePage Methods

### Navigation

```typescript
await basePage.goto('/dashboard');
await basePage.goBack();
await basePage.goForward();
await basePage.reload();
await basePage.getCurrentURL();
```

### Waiting

```typescript
await basePage.waitForElement(locator);
await basePage.waitForElementHidden(locator);
await basePage.waitForNavigation();
await basePage.waitForURL(/.*dashboard/);
```

### Element Interaction

```typescript
await basePage.click(locator);
await basePage.fill(locator, 'value');
await basePage.type(locator, 'text');
await basePage.selectOption(locator, 'value');
await basePage.check(locator);
await basePage.uncheck(locator);
await basePage.hover(locator);
await basePage.focus(locator);
```

### Element State

```typescript
await basePage.isVisible(locator);
await basePage.isHidden(locator);
await basePage.isEnabled(locator);
await basePage.isDisabled(locator);
await basePage.isChecked(locator);
await basePage.countElements(locator);
```

### Getting Values

```typescript
await basePage.getElementText(locator);
await basePage.getInputValue(locator);
await basePage.getAttributeValue(locator, 'aria-label');
```

### Assertions

```typescript
await basePage.assertVisible(locator);
await basePage.assertHidden(locator);
await basePage.assertContainsText(locator, 'expected text');
await basePage.assertHasAttribute(locator, 'attr', 'value');
await basePage.assertHasClass(locator, 'class-name');
```

### Utilities

```typescript
await basePage.takeScreenshot('name');
await basePage.takeElementScreenshot(locator, 'name');
await basePage.executeScript('return 1 + 1');
await basePage.close();
await basePage.acceptAlert();
await basePage.dismissAlert();
```

---

## 📝 Test File Structure

```typescript
import { test, expect } from '@playwright/test';
import { LoginPage } from '@pages/LoginPage';
import { DashboardPage } from '@pages/DashboardPage';
import { testUsers } from '@fixtures/users';

test.describe('Dashboard Tests', () => {
  let loginPage: LoginPage;
  let dashboardPage: DashboardPage;

  test.beforeEach(async ({ page }) => {
    // Initialize page objects
    loginPage = new LoginPage(page);
    dashboardPage = new DashboardPage(page);

    // Perform login
    await loginPage.goto();
    await loginPage.loginWithValidCredentials();
    await dashboardPage.waitForLoadComplete();
  });

  test('should display dashboard title', async () => {
    const title = await dashboardPage.getPageTitle();
    expect(title).toBe('Dashboard');
  });

  test('should show statistics', async () => {
    const passRate = await dashboardPage.getPassRate();
    expect(passRate).toBeGreaterThan(0);
  });

  test('should filter results', async () => {
    await dashboardPage.filterByEnvironment('staging');
    const results = await dashboardPage.getVisibleResults();
    expect(results.length).toBeGreaterThan(0);
  });
});
```

---

## 🔐 Using Test Fixtures

### Importing Users

```typescript
import { testUsers, testData, getTestUserByRole, getLoginCredentials } from '@fixtures/users';

// Using direct import
const adminUser = testUsers.admin;
const userEmail = adminUser.email;
const userPassword = adminUser.password;

// Using helper functions
const admin = getTestUserByRole('admin');
const credentials = getLoginCredentials('admin');

// Using test data
const invalidEmails = testData.invalidEmails;
const securityPayloads = testData.securityPayloads.sqlInjection;
```

### Test User Roles

```typescript
const admin = getTestUserByRole('admin'); // Full access
const user = getTestUserByRole('user'); // Limited access
const guest = getTestUserByRole('guest'); // View-only
const invalid = getTestUserByRole('invalid'); // Invalid credentials
const locked = getTestUserByRole('locked'); // Account locked
```

---

## 🚀 Running Tests

### All Tests

```bash
npm run test:ui
```

### Specific Test File

```bash
npm run test:ui -- tests/ui/auth.spec.ts
```

### Specific Test

```bash
npm run test:ui -- tests/ui/auth.spec.ts -g "should login"
```

### Headed Mode (see browser)

```bash
npm run test:ui -- --headed
```

### Debug Mode

```bash
npm run test:ui -- --debug
```

### Generate Report

```bash
npm run test:ui
npm run test:report
```

---

## 📋 Common Test Patterns

### Login Flow

```typescript
test('user login flow', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.login('user@test.com', 'password');

  // Verify redirect
  await expect(page).toHaveURL(/.*dashboard/);
});
```

### Form Submission

```typescript
test('submit form with validation', async ({ page }) => {
  const form = new MyFormPage(page);
  await form.goto();
  await form.fillForm({
    name: 'John',
    email: 'john@example.com',
  });
  await form.submitForm();
  await form.assertSuccessMessage();
});
```

### Conditional Waiting

```typescript
test('wait for async operations', async ({ page }) => {
  const dashboard = new DashboardPage(page);
  await dashboard.goto();

  // Wait for loading to complete
  await dashboard.waitForLoadingSpinner();

  // Verify data is loaded
  const results = await dashboard.getResults();
  expect(results.length).toBeGreaterThan(0);
});
```

### Error Handling

```typescript
test('handle errors gracefully', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.login('wrong@test.com', 'wrongpass');

  // Check error message
  const errorMsg = await loginPage.getErrorMessage();
  expect(errorMsg).toContain('Invalid credentials');
});
```

---

## 🎨 Locator Strategies

### ID-based (Most Reliable)

```typescript
private readonly submitButton = this.page.locator('button#submit')
```

### Test ID (Recommended)

```typescript
private readonly submitButton = this.page.locator('[data-testid="submit"]')
```

### Class-based

```typescript
private readonly errorMessage = this.page.locator('.error-message')
```

### Role-based (Accessible)

```typescript
private readonly submitButton = this.page.locator('button:has-text("Submit")')
```

### Combine Strategies

```typescript
private readonly card = this.page.locator('[data-testid="stats-card"]')
private readonly value = this.card.locator('.value')
```

---

## 🐛 Debugging Tips

### Take Screenshots

```typescript
test('debug with screenshots', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.takeScreenshot('step-1-login-page');

  await loginPage.login('user@test.com', 'pass');
  await loginPage.takeScreenshot('step-2-after-login');
});
```

### Log Information

```typescript
test('debug with logging', async ({ page }) => {
  const loginPage = new LoginPage(page);

  console.log('Current URL:', await loginPage.getCurrentURL());
  console.log('Page Title:', await loginPage.getPageTitle());

  const errorMsg = await loginPage.getErrorMessage();
  console.log('Error Message:', errorMsg);
});
```

### Pause Execution

```typescript
test('pause for inspection', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.goto();

  // Browser will pause here
  await page.pause();

  await loginPage.login('user@test.com', 'pass');
});
```

---

## ✅ Best Practices

### ✓ DO

```typescript
// Use page objects
const loginPage = new LoginPage(page);

// Use descriptive method names
await loginPage.loginWithValidCredentials();

// Use fixtures for test data
const admin = getTestUserByRole('admin');

// Wait explicitly
await loginPage.waitForElement(locator);

// Assert clearly
await expect(condition).toBe(expected);
```

### ✗ DON'T

```typescript
// Don't use inline locators in tests
await page.click('button#submit');

// Don't use implicit waits
await page.click('button', { timeout: 5000 });

// Don't hardcode credentials
await loginPage.login('admin@test.com', 'admin123');

// Don't use generic method names
await loginPage.click();

// Don't ignore errors
await page.goto(url).catch(() => {});
```

---

## 🔄 Page Object Inheritance

```typescript
// Base functionality shared
class BasePage {
  async click(locator) {
    /* implementation */
  }
  async fill(locator, value) {
    /* implementation */
  }
}

// Page-specific functionality
class LoginPage extends BasePage {
  async login(email, password) {
    /* uses BasePage methods */
  }
}

// In tests
const loginPage = new LoginPage(page);
await loginPage.login('user@test.com', 'pass'); // Calls LoginPage method
await loginPage.click(locator); // Inherited from BasePage
```

---

## 📊 Performance Testing

### Measure Load Time

```typescript
test('measure page load', async ({ page }) => {
  const startTime = Date.now();
  await page.goto('/dashboard');
  const loadTime = Date.now() - startTime;

  expect(loadTime).toBeLessThan(3000); // 3 seconds
});
```

### Measure Interaction

```typescript
test('measure login time', async ({ page }) => {
  const loginPage = new LoginPage(page);

  const startTime = Date.now();
  await loginPage.login('user@test.com', 'pass');
  const loginTime = Date.now() - startTime;

  console.log(`Login completed in ${loginTime}ms`);
  expect(loginTime).toBeLessThan(5000);
});
```

---

## 🎯 Next: Create More Page Objects

Follow this template:

1. **Create the file** in `src/pages/`
2. **Extend BasePage** class
3. **Define locators** as private properties
4. **Implement public methods** for interactions
5. **Add assertions** for verification

### Example: SettingsPage

```typescript
import { BasePage } from './BasePage';
import { Page } from '@playwright/test';

export class SettingsPage extends BasePage {
  private readonly pageTitle = this.page.locator('h1:has-text("Settings")');
  private readonly saveButton = this.page.locator('button[data-testid="save"]');

  constructor(page: Page) {
    super(page);
  }

  async goto() {
    await this.navigateTo('/settings');
  }

  async saveSettings() {
    await this.click(this.saveButton);
    await this.waitForNavigation();
  }
}
```

---

## 📚 Documentation Links

- **Playwright Docs**: https://playwright.dev
- **Best Practices**: See inline comments in BasePage.ts
- **TypeScript Guide**: tsconfig.json in test-framework
- **Configuration**: playwright.config.ts

---

**Ready to Write Tests! 🚀**

Use this guide as reference when creating new tests.
All patterns shown are implemented in auth.spec.ts.
