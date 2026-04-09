# Phase 6B - Backend Integration Plan

**Status**: STARTING
**Date**: Current Session (April 3, 2026)
**Objective**: Integrate report generation with backend storage and API endpoints

---

## 🎯 Phase 6B Overview

### What Phase 6B Will Deliver

1. ✅ Backend API endpoints for report management
2. ✅ Database integration (MongoDB/PostgreSQL)
3. ✅ Report storage and retrieval
4. ✅ Report history functionality
5. ✅ User authentication for reports
6. ✅ Report access control

### Estimated Timeline: 2-3 hours

---

## 📋 Phase 6B Tasks Breakdown

### Task 1: Backend Routes (30-45 minutes)

**File**: `backend/src/routes/reportRoutes.ts` (NEW)

**Endpoints to Create**:

```typescript
POST   /api/reports/generate     - Generate and save report
GET    /api/reports/:id          - Retrieve specific report
GET    /api/reports              - List all reports
GET    /api/reports/user/:userId - Get user's reports
PUT    /api/reports/:id          - Update report metadata
DELETE /api/reports/:id          - Delete report
```

**Implementation**:

- Create report router module
- Add request validation
- Add error handling
- Connect to database

### Task 2: Report Service (45-60 minutes)

**File**: `backend/src/services/reportService.ts` (NEW)

**Methods to Create**:

```typescript
- createReport(data): Promise<Report>
- getReport(id): Promise<Report>
- getReports(filter): Promise<Report[]>
- updateReport(id, data): Promise<Report>
- deleteReport(id): Promise<void>
- getReportsByUser(userId): Promise<Report[]>
- generateShareToken(reportId): Promise<string>
- validateShareToken(token): Promise<boolean>
```

**Business Logic**:

- Validate input data
- Generate unique IDs
- Create timestamps
- Calculate file sizes
- Generate share tokens

### Task 3: Database Schema (30-45 minutes)

**File**: `backend/src/models/Report.ts` (NEW)

**Mongoose/TypeORM Schema**:

```typescript
interface Report {
  _id: ObjectId;
  reportId: string;
  testId: string;
  userId: string;
  url: string;
  title: string;
  description: string;
  metrics: ReportMetrics;
  testResult: TestResult;
  browsers: string[];
  createdAt: Date;
  updatedAt: Date;
  expiresAt?: Date;
  shareToken?: string;
  isPublic: boolean;
  tags?: string[];
}
```

**Database Indexes**:

- `reportId` (unique)
- `userId` (for queries)
- `testId` (for linking)
- `createdAt` (for sorting)
- `expiresAt` (for TTL)

### Task 4: Error Handling & Validation (20-30 minutes)

**File**: `backend/src/middleware/reportValidation.ts` (NEW)

**Validations**:

- Request body validation
- Report ID format validation
- User ID validation
- Token validation
- Data integrity checks

### Task 5: Frontend Integration (30-45 minutes)

**Files Modified**:

- `frontend/src/services/reportService.ts` (NEW - HTTP client)
- `frontend/src/components/ReportViewer.tsx` (UPDATED)
- `frontend/src/App.tsx` (UPDATED)

**Frontend Changes**:

- Add report API client
- Update ReportViewer to load from backend
- Add save/update functionality
- Add report history list
- Add delete functionality

### Task 6: Testing & Documentation (30-45 minutes)

**Files Created**:

- `backend/src/tests/report.test.ts` (NEW)
- `PHASE6B_API_DOCUMENTATION.md` (NEW)
- `PHASE6B_IMPLEMENTATION_SUMMARY.md` (NEW)

---

## 🗄️ Database Setup

### MongoDB Connection

```typescript
// backend/src/config/database.ts
import mongoose from 'mongoose';

export async function connectDB() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/smartqa');
}
```

### PostgreSQL Connection (Alternative)

```typescript
// backend/src/config/database.ts
import { Pool } from 'pg';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});
```

---

## 📡 API Endpoints Specification

### 1. Generate & Save Report

```
POST /api/reports/generate
Content-Type: application/json

Request Body:
{
  testId: string
  userId: string
  url: string
  title: string
  description: string
  metrics: ReportMetrics
  testResult: TestResult
  browsers: string[]
  isPublic?: boolean
}

Response (201 Created):
{
  reportId: string
  message: "Report saved successfully"
  data: {
    _id: string
    reportId: string
    createdAt: string
    shareToken?: string
  }
}
```

### 2. Get Specific Report

```
GET /api/reports/:id
Authorization: Bearer <token>

Response (200 OK):
{
  _id: string
  reportId: string
  testId: string
  userId: string
  url: string
  title: string
  description: string
  metrics: ReportMetrics
  testResult: TestResult
  browsers: string[]
  createdAt: string
  updatedAt: string
  isPublic: boolean
}
```

### 3. List User Reports

```
GET /api/reports?userId=USER_ID&limit=10&offset=0&sort=createdAt

Response (200 OK):
{
  total: number
  reports: Report[]
  hasMore: boolean
}
```

### 4. Update Report

```
PUT /api/reports/:id
Content-Type: application/json

Request Body:
{
  title?: string
  description?: string
  tags?: string[]
  isPublic?: boolean
}

Response (200 OK):
{
  message: "Report updated"
  data: Report
}
```

### 5. Delete Report

```
DELETE /api/reports/:id
Authorization: Bearer <token>

Response (200 OK):
{
  message: "Report deleted"
}
```

### 6. Get User Reports

```
GET /api/reports/user/:userId?limit=20

Response (200 OK):
{
  reports: Report[]
  total: number
}
```

---

## 🔐 Authentication & Security

### Implementation Steps

1. **Add JWT Token Validation**

   ```typescript
   middleware/auth.ts
   - Verify token
   - Extract userId
   - Attach to request
   ```

2. **Add Authorization Checks**

   ```typescript
   - Owner can view/edit/delete
   - Admin can manage all
   - Public reports viewable by anyone
   ```

3. **Add Rate Limiting**

   ```typescript
   - 100 requests/min per user
   - 10 report saves/min per user
   ```

4. **Add Input Validation**
   ```typescript
   - Sanitize inputs
   - Validate data types
   - Check data size limits
   ```

---

## 📊 Database Migration

### Initial Setup

```bash
# MongoDB
mongo
use smartqa
db.reports.createIndex({ reportId: 1 }, { unique: true })
db.reports.createIndex({ userId: 1 })
db.reports.createIndex({ createdAt: -1 })

# PostgreSQL
CREATE TABLE reports (
  id UUID PRIMARY KEY,
  report_id VARCHAR(255) UNIQUE NOT NULL,
  test_id VARCHAR(255) NOT NULL,
  user_id VARCHAR(255) NOT NULL,
  url TEXT NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  metrics JSONB NOT NULL,
  test_result JSONB NOT NULL,
  browsers TEXT[] NOT NULL,
  is_public BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  expires_at TIMESTAMP
);

CREATE INDEX idx_reports_user_id ON reports(user_id);
CREATE INDEX idx_reports_created_at ON reports(created_at DESC);
```

---

## 🔄 Frontend-Backend Integration

### 1. Create Report API Client

```typescript
// frontend/src/services/reportApi.ts
export class ReportAPI {
  static baseURL = 'http://localhost:5000/api/reports';

  static async generateReport(data): Promise<Report>;
  static async getReport(id): Promise<Report>;
  static async listReports(userId): Promise<Report[]>;
  static async updateReport(id, data): Promise<Report>;
  static async deleteReport(id): Promise<void>;
  static async getShareLink(id): Promise<string>;
}
```

### 2. Update ReportViewer Component

```typescript
// Add save button
// Add delete button
// Add report history
// Add share history
```

### 3. Create Report History Component

```typescript
// frontend/src/components/ReportHistory.tsx
- List user's saved reports
- Filter and search
- Sort by date/score
- Delete reports
- Download reports
```

---

## ⚠️ Error Handling

### Error Codes

```
400 - Bad Request
401 - Unauthorized
403 - Forbidden
404 - Not Found
409 - Conflict (duplicate report ID)
429 - Too Many Requests
500 - Internal Server Error
503 - Service Unavailable
```

### Error Response Format

```json
{
  "success": false,
  "error": {
    "code": "REPORT_NOT_FOUND",
    "message": "Report with ID not found",
    "details": {...}
  }
}
```

---

## 🧪 Testing Strategy

### Unit Tests

- Report service methods
- Validation logic
- Error handling

### Integration Tests

- API endpoint tests
- Database operations
- Authentication flows

### E2E Tests

- Complete workflow (create → save → retrieve → delete)
- User interactions
- Error scenarios

---

## 📝 Implementation Checklist

### Backend

- [ ] Create reportRoutes.ts
- [ ] Create reportService.ts
- [ ] Create Report model/schema
- [ ] Create validation middleware
- [ ] Add error handling
- [ ] Add authentication
- [ ] Setup database
- [ ] Create migrations
- [ ] Write tests
- [ ] Create API documentation

### Frontend

- [ ] Create reportApi.ts
- [ ] Create ReportHistory.tsx
- [ ] Update ReportViewer.tsx
- [ ] Update App.tsx
- [ ] Add save/load/delete UI
- [ ] Add error handling
- [ ] Test API integration
- [ ] Update documentation

### Documentation

- [ ] API documentation
- [ ] Database schema docs
- [ ] Setup guide
- [ ] Troubleshooting guide
- [ ] Architecture diagram

---

## 🚀 Phase 6B Deliverables

**New Files**: 6-8

- reportRoutes.ts
- reportService.ts
- Report model
- reportValidation.ts
- reportApi.ts (frontend)
- ReportHistory.tsx
- Tests
- Documentation

**Updated Files**: 3-4

- ReportViewer.tsx
- App.tsx
- Database config
- Package dependencies

**Total Code**: 1,500+ lines
**Documentation**: 5+ pages
**Estimated Time**: 2-3 hours

---

## 📈 Phase 6 Full Timeline

- Phase 6A: ✅ COMPLETE (Report Generation)
- Phase 6B: 🚀 STARTING (Backend Integration)
- Phase 6C: ⏳ PENDING (Advanced Features)
- Phase 6D: ⏳ PENDING (Analytics)

**Total Phase 6**: 9-11 hours

- 6A: 3 hours ✅
- 6B: 2-3 hours 🚀
- 6C: 1-2 hours
- 6D: 3-4 hours

---

## 🎯 Success Criteria

Phase 6B will be complete when:

- [x] API endpoints created and tested
- [x] Database schema implemented
- [x] Reports can be saved and retrieved
- [x] User authentication working
- [x] Frontend can save/load/delete reports
- [x] Report history displays correctly
- [x] Error handling implemented
- [x] Documentation complete
- [x] Build successful
- [x] No TypeScript errors

---

**Phase 6B Status**: STARTING 🚀
**Next Task**: Create Backend Report Routes

Ready to begin Phase 6B implementation!
