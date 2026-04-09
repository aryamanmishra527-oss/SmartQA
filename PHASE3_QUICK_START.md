# 🚀 Phase 3: API Testing - Quick Start Guide

**Setup Time**: 5 minutes  
**Difficulty**: Intermediate  
**Prerequisites**: Phase 2 completed ✅

---

## 📦 What's New in Phase 3?

Phase 3 adds comprehensive API testing capabilities to SmartQA:

- ✅ HTTP client wrapper (BaseAPI)
- ✅ API client classes (TestRuns, Results, Analytics)
- ✅ Global setup/teardown for test lifecycle
- ✅ 584 lines of test data
- ✅ 24 helper functions
- ✅ 30+ API authentication tests
- ✅ Complete documentation

---

## 🎯 5-Minute Setup

### Step 1: Verify API Tests Exist

```bash
# Navigate to test-framework
cd c:\SmartQA\test-framework

# List API test files
dir tests\api
# You should see:
# - auth.api.spec.ts (✅ COMPLETE)
# - testRuns.api.spec.ts (planned)
# - results.api.spec.ts (planned)
# - analytics.api.spec.ts (planned)
```

### Step 2: Check API Infrastructure Files

```bash
# Verify API source files
dir src\api
# You should see:
# ✅ BaseAPI.ts (HTTP client)
# ✅ TestRunsAPI.ts
# ✅ ResultsAPI.ts
# ✅ AnalyticsAPI.ts
# ✅ apiTestData.ts
# ✅ apiHelpers.ts

# Verify config files
dir src\config
# You should see:
# ✅ globalSetup.ts
# ✅ globalTeardown.ts
```

### Step 3: Run Your First API Test

```bash
# From test-framework directory
npm run test:api

# Or run specific test
npm run test:api -- auth.api.spec.ts

# Run with browser
npm run test:api -- --project=chromium

# Generate HTML report
npm run test:api -- --reporter=html
```

### Step 4: View Results

```bash
# Open HTML report (after test run)
start playwright-report/index.html

# Or check JSON results
type test-results/results.json
```

### Step 5: Start Writing Your Own Tests

See the **Test Writing Guide** below.

---

## 🏗️ Architecture Overview

### File Organization

```
test-framework/
├── src/
│   ├── api/                    # 🆕 API Testing Layer
│   │   ├── BaseAPI.ts          # HTTP client wrapper
│   │   ├── TestRunsAPI.ts      # Test Runs endpoints
│   │   ├── ResultsAPI.ts       # Results endpoints
│   │   ├── AnalyticsAPI.ts     # Analytics endpoints
│   │   ├── apiTestData.ts      # All test data
│   │   └── apiHelpers.ts       # Reusable helpers
│   ├── config/                 # 🆕 Test Lifecycle
│   │   ├── globalSetup.ts      # Pre-test setup
│   │   └── globalTeardown.ts   # Post-test cleanup
│   ├── pages/                  # (Phase 2)
│   └── fixtures/               # (Phase 2)
├── tests/
│   ├── api/                    # 🆕 API Tests
│   │   ├── auth.api.spec.ts    # ✅ 30+ tests
│   │   ├── testRuns.api.spec.ts
│   │   ├── results.api.spec.ts
│   │   └── analytics.api.spec.ts
│   └── ui/                     # (Phase 2)
```

### How It Works

```
🚀 Test Execution Flow
│
├─ 1. globalSetup.ts (runs once)
│   ├─ Wait for API server
│   ├─ Create test database
│   ├─ Create test users
│   ├─ Generate tokens
│   └─ Setup test projects
│
├─ 2. Test Suite Runs
│   ├─ auth.api.spec.ts ✅
│   ├─ testRuns.api.spec.ts (planned)
│   ├─ results.api.spec.ts (planned)
│   └─ analytics.api.spec.ts (planned)
│
│   Each test:
│   ├─ Create API client
│   ├─ Make API call
│   ├─ Assert response
│   └─ Log results
│
└─ 3. globalTeardown.ts (runs once)
    ├─ Archive results
    ├─ Cleanup test data
    ├─ Delete test users
    ├─ Generate reports
    └─ Store metadata
```

---

## 📚 Test Writing Guide

### Pattern 1: Simple API Test

```typescript
import { test, expect } from '@playwright/test';
import BaseAPI from '@api/BaseAPI';
import { assertSuccess } from '@api/apiHelpers';

test.describe('API: My Feature', () => {
  let api: BaseAPI;

  test.beforeEach(async () => {
    api = new BaseAPI();
  });

  test('should perform action successfully', async () => {
    // Make API call
    const response = await api.get('/api/my-endpoint');

    // Assert response
    assertSuccess(response);
    expect(response.body).toHaveProperty('id');
  });
});
```

### Pattern 2: Authenticated API Test

```typescript
test('should access protected endpoint', async () => {
  // Set auth token
  api.setAuthToken('your-jwt-token-here');

  // Make authenticated call
  const response = await api.get('/api/protected');

  // Assert
  assertSuccess(response);
});
```

### Pattern 3: POST Request with Data

```typescript
test('should create resource', async () => {
  const payload = {
    name: 'Test Run',
    projectId: '507f1f77bcf86cd799439011',
    description: 'Testing',
  };

  const response = await api.post('/api/test-runs', payload);

  assertSuccess(response);
  expect(response.body).toHaveProperty('id');
});
```

### Pattern 4: Error Handling

```typescript
test('should handle invalid request', async () => {
  const response = await api.post('/api/test-runs', {
    name: '', // Invalid: empty
  });

  // Assert error
  expect(response.status).toBe(400);
  expect(response.body).toHaveProperty('error');
});
```

### Pattern 5: Using Test Data

```typescript
import { authTestData } from '@api/apiTestData';

test('should login with valid credentials', async () => {
  const response = await api.post('/api/auth/login', authTestData.validCredentials);

  assertSuccess(response);
});

test('should reject invalid emails', async () => {
  for (const email of authTestData.invalidEmails) {
    const response = await api.post('/api/auth/login', {
      email,
      password: authTestData.validPasswords[0],
    });

    expect(response.status).toBe(400);
  }
});
```

### Pattern 6: Using Helpers

```typescript
import {
  assertSuccess,
  extractField,
  generateRandomEmail,
  generateRandomId,
} from '@api/apiHelpers';

test('should extract and use response data', async () => {
  const response = await api.post('/api/users', {
    email: generateRandomEmail(),
    password: 'SecurePass123!',
  });

  assertSuccess(response);

  // Extract user ID
  const userId = extractField(response, 'id');
  expect(userId).toBeDefined();
});
```

---

## 🔧 Common Tasks

### Task 1: Create New API Client

```typescript
// src/api/MyAPI.ts
import BaseAPI, { APIResponse } from './BaseAPI';

export class MyAPI extends BaseAPI {
  private endpoint = '/api/my-resource';

  async getAll(): Promise<APIResponse> {
    return this.get(this.endpoint);
  }

  async getById(id: string): Promise<APIResponse> {
    return this.get(`${this.endpoint}/${id}`);
  }

  async create(payload: any): Promise<APIResponse> {
    return this.post(this.endpoint, payload);
  }
}
```

### Task 2: Create New Test Suite

```typescript
// tests/api/my-feature.api.spec.ts
import { test, expect } from '@playwright/test';
import MyAPI from '@api/MyAPI';
import { assertSuccess } from '@api/apiHelpers';

test.describe('API: My Feature', () => {
  let api: MyAPI;

  test.beforeEach(async () => {
    api = new MyAPI();
  });

  // Add your tests here
});
```

### Task 3: Add Custom Test Data

```typescript
// In apiTestData.ts, add new category:

export const myTestData = {
  validPayload: {
    // ...
  },
  invalidPayloads: [
    // ...
  ],
  edgeCases: {
    // ...
  },
};
```

### Task 4: Use Custom Assertions

```typescript
import { assertMatchesSchema } from '@api/apiHelpers';

test('should validate response schema', async () => {
  const response = await api.get('/api/resource');

  const expectedSchema = {
    id: 'string',
    name: 'string',
    createdAt: 'string',
    status: 'string',
  };

  assertMatchesSchema(response, expectedSchema);
});
```

---

## 📊 Available Test Data

### Authentication

```typescript
authTestData.validCredentials; // Email + password
authTestData.validEmails; // 5+ valid emails
authTestData.invalidEmails; // 6+ invalid emails
authTestData.validPasswords; // 5+ strong passwords
authTestData.invalidPasswords; // 5+ weak passwords
```

### Test Runs

```typescript
testRunTestData.validPayload; // Valid test run
testRunTestData.invalidPayload; // Invalid test run
testRunTestData.edgeCases; // Edge cases
testRunTestData.statuses; // All valid statuses
```

### Results

```typescript
testResultTestData.validPayload; // Passing test
testResultTestData.failedTest; // Failed test with error
testResultTestData.flakyTest; // Flaky test
testResultTestData.skippedTest; // Skipped test
```

### Security

```typescript
securityTestData.sqlInjectionPayloads; // SQL injection examples
securityTestData.xssPayloads; // XSS examples
securityTestData.commandInjectionPayloads;
securityTestData.pathTraversalPayloads;
```

---

## 🛠️ Useful Helper Functions

### Assertions

```typescript
assertSuccess(response)              // Assert 2xx status
assertError(response)                // Assert 4xx/5xx status
assertClientError(response)          // Assert 4xx
assertServerError(response)          // Assert 5xx
assertHasFields(response, ['id'])    // Assert fields exist
assertArrayLength(response, 5)       // Assert array length
assertMatchesSchema(response, {...}) // Assert structure
```

### Data Operations

```typescript
extractField(response, 'id'); // Get single field
extractFields(response, ['id', 'name']); // Get multiple fields
generateRandomString(10); // Random string
generateRandomEmail(); // Random email
generateRandomId(); // Random ID
```

### Testing Utilities

```typescript
retryWithBackoff(() => api.get('/test'), 3)   // Retry with backoff
waitForCondition(async () => {...}, 5000)     // Wait for condition
measureDuration(async () => api.get('/api'))  // Measure time
```

---

## 🚦 Common Scenarios

### Scenario 1: Test Login Flow

```typescript
test('complete login flow', async () => {
  // 1. Register new user
  const registerRes = await api.post('/api/auth/register', {
    email: 'newuser@test.com',
    password: 'SecurePass123!',
  });
  assertSuccess(registerRes);

  // 2. Login with credentials
  const loginRes = await api.post('/api/auth/login', {
    email: 'newuser@test.com',
    password: 'SecurePass123!',
  });
  assertSuccess(loginRes);

  // 3. Use token
  const body = loginRes.body as Record<string, any>;
  api.setAuthToken(body.token);

  // 4. Access protected endpoint
  const protectedRes = await api.get('/api/protected');
  assertSuccess(protectedRes);
});
```

### Scenario 2: Test Error Handling

```typescript
test('handle various error cases', async () => {
  const scenarios = [
    { email: '', password: 'Pass123!', expectedStatus: 400 },
    { email: 'invalid', password: 'Pass123!', expectedStatus: 400 },
    { email: 'user@test.com', password: 'wrong', expectedStatus: 401 },
  ];

  for (const scenario of scenarios) {
    const response = await api.post('/api/auth/login', {
      email: scenario.email,
      password: scenario.password,
    });

    expect(response.status).toBe(scenario.expectedStatus);
  }
});
```

### Scenario 3: Test Pagination

```typescript
test('test paginated results', async () => {
  const page1 = await api.get('/api/results', {
    query: { page: 1, limit: 10 },
  });

  const page2 = await api.get('/api/results', {
    query: { page: 2, limit: 10 },
  });

  assertSuccess(page1);
  assertSuccess(page2);

  // Results should be different
  expect(page1.body).not.toEqual(page2.body);
});
```

---

## 🐛 Debugging

### Enable Request Logging

```typescript
test('with detailed logging', async () => {
  const response = await api.post('/api/auth/login', credentials);

  // Print all requests and responses
  api.printRequestLog();
});
```

### Check Request Details

```typescript
const log = api.getRequestLog();
console.log(JSON.stringify(log, null, 2));

// Shows:
// - All requests made
// - All responses received
// - Timestamps
// - Any errors
```

### Run Single Test

```bash
# Run specific test
npm run test:api -- --grep "should login successfully"

# Run with debug
npm run test:api -- --debug auth.api.spec.ts
```

---

## 📚 Next Steps

### Learn More

1. Read `PHASE3_STATUS.md` for complete details
2. Review `auth.api.spec.ts` for test examples
3. Check BaseAPI.ts source for available methods
4. Study apiHelpers.ts for all helper functions

### Create Tests

1. Create new test file in `tests/api/`
2. Follow patterns from `auth.api.spec.ts`
3. Use test data from `apiTestData.ts`
4. Use helpers from `apiHelpers.ts`
5. Run and iterate

### Next Phases

- Phase 3 (Continued): Complete remaining API test suites
- Phase 4: Performance and load testing
- Phase 5: Security testing
- Phase 6: Advanced reporting

---

## 🆘 Troubleshooting

### Issue: API tests not found

```bash
# Ensure tests are in correct location
ls tests/api/
# Should show: auth.api.spec.ts
```

### Issue: Import errors

```bash
# Verify path aliases in tsconfig.json
# @api should point to src/api
```

### Issue: API connection failed

```bash
# Ensure backend API is running on port 5000
# Check API_BASE_URL environment variable
```

### Issue: Tests timeout

```bash
# Check API response time
# Increase timeout in test if needed
api.setTimeout(30000) // 30 seconds
```

---

## 📞 Quick Commands

```bash
# Run all API tests
npm run test:api

# Run specific suite
npm run test:api -- auth.api.spec.ts

# Run with HTML report
npm run test:api -- --reporter=html

# Run with debugging
npm run test:api -- --debug

# Run specific test by name
npm run test:api -- --grep "should login"

# Run in serial (one at a time)
npm run test:api -- --workers=1

# Generate detailed report
npm run test:api -- --reporter=json

# View report
start playwright-report/index.html
```

---

**Status**: ✅ Phase 3 Ready for Testing  
**Next**: Run your first API test with `npm run test:api`!

---

💡 **Pro Tip**: Start with the `auth.api.spec.ts` tests to understand the pattern, then create your own tests!
