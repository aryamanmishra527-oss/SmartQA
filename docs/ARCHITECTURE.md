# Architecture Documentation

## SmartQA System Architecture

### High-Level Overview

SmartQA is a distributed test automation platform with three main layers:

```
┌─────────────────────────────────────────────────────────────┐
│                    Frontend Layer                            │
│  (React Vite - Dashboard, Analytics, Test Management UI)    │
└────────────┬──────────────────────────────────┬─────────────┘
             │ HTTP/REST                        │ WebSocket
             │                                  │
┌────────────▼──────────────────────────────────▼─────────────┐
│                    API Layer                                 │
│    (Express.js - Test Orchestration & Result Management)    │
└────────────┬──────────────────────────────────┬─────────────┘
             │ Query/Write                      │ Query
             │                                  │
┌────────────▼──────────────────────────────────▼─────────────┐
│                   Data Layer                                 │
│          (MongoDB - Test Results, Analytics, Config)        │
└─────────────────────────────────────────────────────────────┘

           ┌─────────────────────────────────┐
           │   Test Execution Layer          │
           │  (Playwright, Jest, Supertest)  │
           │  (Docker Containers)            │
           └──────────────┬──────────────────┘
                          │ Report Results
                          │ Store Metadata
                          ▼
```

### Component Architecture

#### 1. Frontend (`/frontend`)

**Purpose**: Real-time dashboard for test analytics, trend visualization, and flaky test detection.

**Key Components**:

- **DashboardLayout**: Main layout wrapper with navigation
- **TestResultsTable**: Paginated table of test runs
- **FlakyTestChart**: Recharts visualization of flaky test percentages
- **TrendAnalysis**: Historical trend charts with AI insights
- **TestDetail**: Deep-dive into individual test failures

**Data Flow**:

```
API Call → Axios Client → Zustand Store → React Components → UI Update
```

**State Management**:

- Zustand stores for global state (test results, filters, user session)
- Local component state for UI interactions
- React Router for navigation

#### 2. Backend (`/backend`)

**Purpose**: RESTful API for test orchestration, result persistence, and analytics calculation.

**Key Routes** (to be implemented):

```
POST   /api/v1/test-runs              # Trigger test run
GET    /api/v1/test-runs              # List all runs
GET    /api/v1/test-runs/:id          # Get run details
GET    /api/v1/analytics/flaky-tests  # Get flaky test insights
GET    /api/v1/analytics/trends       # Get historical trends
POST   /api/v1/results                # Store test results
```

**Middleware Stack**:

- CORS for cross-origin requests
- Helmet for security headers
- Error handling middleware
- Logging middleware (Pino)
- Authentication middleware (JWT - future)

**Services Layer**:

- `TestRunService`: Orchestrate test execution
- `ResultsService`: Store and query test results
- `AnalyticsService`: Calculate flaky rates, trends
- `NotificationService`: Send alerts on high-risk tests

#### 3. Test Framework (`/test-framework`)

**Purpose**: Centralized test automation with UI, API, and performance testing capabilities.

**Architecture - Page Object Model (POM)**:

```
tests/ui/
├── login.spec.ts          # Test specifications
├── dashboard.spec.ts
└── pages/
    ├── LoginPage.ts       # Page Objects
    ├── DashboardPage.ts
    └── BasePage.ts        # Common page logic
```

**API Testing Layer**:

```
tests/api/
├── test-runs.spec.ts      # API test specs
└── ../api/
    ├── TestRunsAPI.ts     # API client wrappers
    └── BaseAPI.ts         # Common API logic
```

**Fixtures & Data**:

```
src/fixtures/
├── test-data.json         # Test data
├── mock-responses.json    # API mocks
└── users.ts               # User fixtures
```

### Execution Flow

#### Test Execution Flow

```
1. User Triggers Test Run (Dashboard)
   │
2. Dashboard → Backend POST /api/v1/test-runs
   │
3. Backend:
   ├─ Creates TestRun document in MongoDB
   ├─ Publishes job to test queue
   └─ Returns run ID
   │
4. Test Runner (Docker Container):
   ├─ Picks up job from queue
   ├─ Executes Playwright tests (UI)
   ├─ Executes Jest tests (API)
   ├─ Executes Performance tests
   └─ Reports results
   │
5. Results → Backend POST /api/v1/results
   │
6. Backend:
   ├─ Stores results in MongoDB
   ├─ Calculates flakiness metrics
   ├─ Updates test metadata
   └─ Publishes event to dashboard
   │
7. Dashboard (WebSocket):
   ├─ Receives live update
   └─ Refreshes test results UI
```

### MongoDB Schema Design

#### Collections

**1. test_runs**

```typescript
{
  _id: ObjectId;
  runId: UUID;
  name: string;
  status: 'RUNNING' | 'PASSED' | 'FAILED' | 'INCOMPLETE';
  startTime: Date;
  endTime: Date;
  duration: number;
  environment: string;
  branch: string;
  commitHash: string;
  triggeredBy: string;
  totalTests: number;
  passedTests: number;
  failedTests: number;
  skippedTests: number;
  flakyTests: number;
  createdAt: Date;
  updatedAt: Date;
}
```

**2. test_results**

```typescript
{
  _id: ObjectId
  runId: UUID
  testId: UUID
  testName: string
  testSuite: string
  status: 'PASSED' | 'FAILED' | 'SKIPPED'
  duration: number
  errorMessage?: string
  stackTrace?: string
  lastFailure?: Date
  failureCount: number
  totalRuns: number
  flakinessPercentage: number
  executedAt: Date
  browser?: string
  environment: string
  metadata: {
    retryCount: number
    parallelWorker: number
    screenshotPath?: string
  }
  createdAt: Date
  updatedAt: Date
}
```

**3. test_metrics**

```typescript
{
  _id: ObjectId
  date: Date
  environmentGroup: string
  totalTestsRun: number
  passRate: number
  failRate: number
  flakyTestCount: number
  highRiskTests: string[]  // Tests failing > 20%
  averageDuration: number
  p95Duration: number
  p99Duration: number
  createdAt: Date
}
```

### Error Handling Strategy

**Multi-Layer Approach**:

1. **Frontend** (React):
   - Try-catch in async functions
   - Error boundary components
   - User-friendly error messages
   - Automatic retry with exponential backoff

2. **Backend** (Express):
   - Global error middleware
   - Validation middleware (Joi)
   - Structured logging (Pino)
   - Graceful degradation

3. **Test Framework**:
   - Playwright automatic retries
   - Jest timeout handlers
   - Fixture setup/teardown error handling
   - Screenshot/video on failure

### Scalability Considerations

1. **Horizontal Scaling**:
   - Stateless Express API
   - Docker Compose scales test runners
   - MongoDB connection pooling
   - Frontend served via CDN

2. **Performance**:
   - Vite code splitting
   - MongoDB indexing on frequently queried fields
   - API response caching
   - Parallel test execution (configurable workers)

3. **Monitoring**:
   - Pino structured logging
   - Allure reports
   - Dashboard analytics
   - Error tracking (Sentry - future)

### Security Architecture

1. **Frontend**:
   - HTTPS only (production)
   - CSP headers
   - XSS prevention

2. **Backend**:
   - Helmet middleware
   - Input validation (Joi)
   - MongoDB injection prevention
   - CORS policy

3. **Infrastructure**:
   - Docker network isolation
   - Environment variable secrets
   - Database authentication
   - API rate limiting (future)

### CI/CD Integration

GitHub Actions Pipeline:

```yaml
1. Push to PR/Branch
2. Lint & Type Check
3. Unit Tests
4. Build Artifacts
5. Deploy to Staging
6. Run Full Test Suite
7. Collect Results
8. Update Dashboard
9. Post Results to PR
```

---

**Next Steps**: Implementation begins with Phase 2: Core Framework setup.
