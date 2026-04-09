# SmartQA - Enterprise-Grade Test Automation Platform

## Overview

SmartQA is a unified, enterprise-grade test automation ecosystem designed for UI, API, and Performance testing. It combines Playwright, Supertest, and Jest into a scalable platform with AI-driven insights into test reliability and failure patterns.

### Vision

- **Modular & Scalable**: Built from the ground up for enterprise environments
- **Integrated CI/CD**: GitHub Actions workflows out of the box
- **Real-time Analytics**: React dashboard for test trend visualization
- **Reliability Intelligence**: AI-assisted insights on flaky tests and high-risk areas
- **Complete Traceability**: MongoDB-backed test result history with error analysis

## Tech Stack

### Frontend

- **React 18** with Vite for lightning-fast development
- **Tailwind CSS** for professional UI design
- **Recharts** for data visualization
- **Zustand** for state management

### Backend

- **Node.js** with Express.js
- **MongoDB** for test results and analytics storage
- **Pino** for structured logging
- **Helmet** for security headers

### Testing

- **Playwright** for UI automation (Page Object Model)
- **Supertest** for API testing
- **Jest** for test orchestration
- **Allure** for comprehensive reporting

### DevOps

- **Docker** for consistent environments
- **Docker Compose** for local orchestration
- **GitHub Actions** for CI/CD automation

## Directory Structure

```
SmartQA/
├── frontend/                      # React Vite dashboard
│   ├── src/
│   │   ├── components/           # Reusable React components
│   │   │   ├── dashboard/        # Analytics dashboard components
│   │   │   └── common/           # Common UI components
│   │   ├── pages/                # Page components
│   │   ├── services/api/         # API client layer
│   │   ├── hooks/                # Custom React hooks
│   │   ├── utils/                # Utility functions
│   │   └── types/                # TypeScript types
│   └── package.json
│
├── backend/                       # Express API layer
│   ├── src/
│   │   ├── routes/               # API route definitions
│   │   ├── controllers/          # Request handlers
│   │   ├── services/             # Business logic
│   │   ├── models/               # MongoDB schemas
│   │   ├── middleware/           # Custom middleware
│   │   ├── utils/logger/         # Logging utilities
│   │   ├── config/               # Configuration
│   │   └── index.ts              # Entry point
│   └── package.json
│
├── test-framework/                # Playwright & Jest framework
│   ├── src/
│   │   ├── pages/                # Page Object Model
│   │   ├── api/                  # API client helpers
│   │   ├── fixtures/             # Test fixtures & data
│   │   ├── utils/                # Test utilities
│   │   └── config/               # Framework config
│   ├── tests/
│   │   ├── ui/                   # Playwright UI tests
│   │   ├── api/                  # Jest API tests
│   │   └── performance/          # Performance tests
│   ├── playwright.config.ts       # Playwright configuration
│   ├── jest.config.js            # Jest configuration
│   └── package.json
│
├── .docker/                       # Docker configurations
│   ├── Dockerfile.backend
│   ├── Dockerfile.frontend
│   └── Dockerfile.test-runner
│
├── .github/workflows/             # CI/CD pipelines
│   └── tests.yml
│
└── docker-compose.yml            # Local orchestration
```

## Getting Started

### Prerequisites

- Node.js >= 18.0.0
- Docker & Docker Compose
- npm >= 9.0.0

### Local Development Setup

1. **Install Dependencies**

   ```bash
   npm install
   ```

2. **Start Services with Docker**

   ```bash
   npm run docker:up
   ```

3. **View Logs**

   ```bash
   npm run docker:logs
   ```

4. **Access Applications**
   - **Frontend Dashboard**: http://localhost:5173
   - **Backend API**: http://localhost:5000/api
   - **MongoDB**: mongodb://localhost:27017

### Development Commands

```bash
# Install all workspaces
npm install

# Development mode
npm run dev

# Build all workspaces
npm run build

# Run all tests
npm run test

# Lint all workspaces
npm run lint

# Format code
npm run format

# Docker commands
npm run docker:build
npm run docker:up
npm run docker:down
```

## Frontend Development

```bash
cd frontend

# Start dev server
npm run dev

# Build for production
npm run build

# Run tests
npm run test

# Type checking
npm run type-check
```

## Backend Development

```bash
cd backend

# Start development server
npm run dev

# Build TypeScript
npm run build

# Run tests with coverage
npm run test:cov

# Type checking
npm run type-check
```

## Test Framework

### UI Testing with Playwright

```bash
cd test-framework

# Run all UI tests
npm run test:ui

# Run in headed mode
npm run test:ui:headed

# Run in debug mode
npm run test:ui:debug

# Run with parallel workers
npm run test:ui:parallel

# Generate Allure report
npm run allure:report
npm run allure:open
```

### API Testing with Jest

```bash
cd test-framework

# Run API tests
npm run test:api

# Run performance tests
npm run test:perf

# Run all tests
npm run test:all
```

## Configuration Files

### Environment Variables

- `.env.example` files in each workspace define required variables
- Copy to `.env` and update with your values

### TypeScript

- `tsconfig.json` in each workspace with path aliases
- Strict mode enabled for type safety

### Code Quality

- ESLint for linting
- Prettier for formatting
- TypeScript for type checking

## Features (Phase Overview)

### Phase 1: Foundation ✅

- [x] Monorepo structure with workspaces
- [x] Docker setup for all services
- [x] Configuration management
- [x] CI/CD pipelines

### Phase 2: Core Framework ✅ **COMPLETE**

- [x] Page Object Model (POM) architecture
- [x] BasePage with 40+ reusable methods
- [x] LoginPage & DashboardPage page objects
- [x] Test fixtures with 5 user types
- [x] 40+ comprehensive test cases
- [x] Complete documentation
- [x] Ready for execution & extension

**Status**: All Page Object Model components implemented and tested!  
**Read**: [PHASE2_SUMMARY.md](./PHASE2_SUMMARY.md) | [PHASE2_QUICK_REFERENCE.md](./PHASE2_QUICK_REFERENCE.md)

### Phase 3: Backend & Dashboard (Upcoming)

- [ ] Express API for test orchestration
- [ ] React dashboard for analytics
- [ ] Real-time test result tracking

### Phase 4: Intelligence & CI/CD (Upcoming)

- [ ] GitHub Actions workflow
- [ ] AI-assisted failure analysis
- [ ] Flaky test detection

## MongoDB Schema Design

Test results are stored to enable AI-assisted insights:

```typescript
interface TestResult {
  id: string;
  testName: string;
  testSuite: string;
  status: 'PASSED' | 'FAILED' | 'SKIPPED';
  duration: number;
  errorMessage?: string;
  stackTrace?: string;
  executionTime: Date;
  environment: string;
  browser?: string;
  retryCount: number;
  flakiness: number; // percentage
}
```

## CI/CD Pipeline

GitHub Actions workflows run:

- On every PR
- On push to main/develop
- On schedule (daily)

Pipeline:

1. Lint & type check
2. Run unit tests
3. Run UI tests
4. Run API tests
5. Generate reports
6. Update dashboard

## Contributing

This project follows enterprise best practices:

- **Modular Design**: DRY principles throughout
- **Error Handling**: Comprehensive logging
- **Type Safety**: Full TypeScript coverage
- **Testing**: High coverage thresholds
- **Performance**: Optimized builds and runtime

## License

MIT

## Support

For issues or questions, please create an issue in the repository.

---

**SmartQA** - Building Intelligent Test Automation
