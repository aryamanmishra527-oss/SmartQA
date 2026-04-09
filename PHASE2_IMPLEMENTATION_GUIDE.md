# Phase 2: Core Framework - Implementation Guide

## 🎯 Phase 2 Objectives

### Primary Goals

1. **Page Object Model (POM)** - Implement reusable page abstractions
2. **Test Fixtures** - Create data factories and setup/teardown
3. **Global Configuration** - Setup test authentication and utilities
4. **Parallel Execution** - Configure worker pool strategy
5. **Sample Test Suite** - Build real test scenarios

### Timeline

- **Week 1**: POM Architecture + Base Classes
- **Week 2**: Test Fixtures & Global Setup
- **Week 3**: Sample Tests & Execution Strategy
- **Week 4**: Integration & Optimization

---

## 📋 Detailed Breakdown

### 1. Page Object Model (POM) Architecture

#### Files to Create

```
test-framework/src/pages/
├── BasePage.ts              # Base class for all pages
├── LoginPage.ts             # Login page object
├── DashboardPage.ts         # Dashboard page object
├── TestResultsPage.ts       # Test results page
└── CommonElements.ts        # Shared elements
```

#### BasePage Features

- Browser instance management
- Wait strategies
- Common actions (click, type, navigate)
- Screenshot/video helpers
- Error handling

#### Page Objects Features

- Locators as private properties
- Public methods for user actions
- Validation methods
- Navigation helpers

### 2. Test Fixtures & Data Factories

#### Files to Create

```
test-framework/src/fixtures/
├── users.ts                 # Test user data
├── testData.ts              # Test scenarios
├── mockResponses.ts         # API mocks
├── authenticator.ts         # Auth token generator
└── factories.ts             # Data factories
```

#### Features

- User credentials (admin, user, guest)
- Test data scenarios
- API response mocks
- Authentication token generation
- Data cleanup/teardown

### 3. Global Setup/Teardown

#### Files to Create

```
test-framework/src/config/
├── globalSetup.ts           # Global test setup
├── globalTeardown.ts        # Global test teardown
├── testConfig.ts            # Test configuration
└── hooks.ts                 # Before/After hooks
```

#### Features

- Database initialization
- Test user creation
- API authentication
- Report initialization
- Cleanup after tests

### 4. Test Utilities

#### Files to Create

```
test-framework/src/utils/
├── waitHelpers.ts           # Wait strategies
├── assertions.ts            # Custom assertions
├── helpers.ts               # Utility functions
├── logger.ts                # Test logging
└── reporters.ts             # Report generators
```

### 5. Sample Test Suite

#### Files to Create

```
test-framework/tests/ui/
├── auth.spec.ts             # Authentication tests
├── dashboard.spec.ts        # Dashboard tests (updated)
├── testResults.spec.ts      # Test results tests
└── flaky.spec.ts            # Flaky test detection
```

#### API Tests

```
test-framework/tests/api/
├── auth.spec.ts             # Auth endpoints
├── testRuns.spec.ts         # Test run endpoints
├── results.spec.ts          # Results endpoints
└── analytics.spec.ts        # Analytics endpoints
```

---

## 🛠️ Implementation Strategy

### Step 1: BasePage Architecture

```typescript
// Key methods:
- constructor(page: Page)
- goto(url: string)
- click(locator: string)
- fill(locator: string, value: string)
- waitForElement(locator: string)
- takeScreenshot(name: string)
- getCurrentUrl()
- getPageTitle()
```

### Step 2: Page Objects

```typescript
// Example: LoginPage
- emailInput: Locator
- passwordInput: Locator
- loginButton: Locator
- errorMessage: Locator

Public Methods:
- login(email: string, password: string)
- getErrorMessage()
- isLoginFormVisible()
```

### Step 3: Test Fixtures

```typescript
// User fixtures
export const testUsers = {
  admin: { email: 'admin@smartqa.local', password: 'Admin123!' },
  user: { email: 'user@smartqa.local', password: 'User123!' },
  guest: { email: 'guest@smartqa.local', password: 'Guest123!' },
};

// Test data
export const dashboardTestData = {
  testRun: { name: 'Sample Run', environment: 'staging' },
  filter: { status: 'failed', limit: 10 },
};
```

### Step 4: Global Setup

```typescript
// Setup: Initialize DB, create users, setup auth
// Teardown: Clear data, disconnect, archive results
```

### Step 5: Sample Tests

```typescript
// Example test structure:
test('Should login with valid credentials', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.login('user@smartqa.local', 'User123!');
  // Assertions
});
```

---

## 🎯 Phase 2 Deliverables Checklist

### Week 1

- [ ] BasePage class implemented
- [ ] LoginPage object created
- [ ] DashboardPage object created
- [ ] CommonElements defined
- [ ] Page object tests passing

### Week 2

- [ ] User fixtures created
- [ ] Test data factories implemented
- [ ] Global setup script
- [ ] Global teardown script
- [ ] Authentication helpers

### Week 3

- [ ] Sample login tests (UI)
- [ ] Sample dashboard tests (UI)
- [ ] Sample API tests (Jest)
- [ ] Test result tracking
- [ ] Error handling tests

### Week 4

- [ ] Parallel execution verified
- [ ] Performance baselines set
- [ ] Documentation updated
- [ ] Team training completed
- [ ] Phase 2 sign-off

---

## 📊 Success Metrics

- ✅ All page objects created and tested
- ✅ Test fixtures comprehensive
- ✅ Parallel execution working (4 workers)
- ✅ 10+ sample tests passing
- ✅ 70%+ code coverage
- ✅ Documentation updated

---

## 🚀 Let's Begin!

Ready to start implementing Phase 2. Which component should we build first?

1. **BasePage** - Foundation (recommended)
2. **LoginPage** - First page object
3. **Test Fixtures** - Data foundation
4. **Global Setup** - Configuration

**Recommendation**: Start with BasePage → Move to LoginPage → Add Tests
