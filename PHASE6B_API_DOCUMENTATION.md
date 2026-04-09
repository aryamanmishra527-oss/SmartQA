# Phase 6B - API Documentation

**Date**: April 3, 2026
**Status**: ✅ COMPLETE
**Version**: 1.0.0

---

## 📋 Table of Contents

1. [Overview](#overview)
2. [Base URL](#base-url)
3. [Authentication](#authentication)
4. [Error Handling](#error-handling)
5. [Endpoints](#endpoints)
   - [Report Generation](#report-generation)
   - [Report Retrieval](#report-retrieval)
   - [Report Management](#report-management)
   - [Sharing](#sharing)
   - [Statistics](#statistics)

---

## Overview

The SmartQA Report API enables comprehensive test report management, including creation, storage, retrieval, and sharing of test results.

### Key Features

- ✅ Generate and save reports with metrics
- ✅ Retrieve reports with filtering and sorting
- ✅ Create shareable public links
- ✅ User-level access control
- ✅ Advanced search and filtering
- ✅ Report history and statistics
- ✅ TTL-based automatic deletion

---

## Base URL

```
http://localhost:5000/api
```

### Environment Variables

```bash
MONGODB_URI=mongodb://localhost:27017/smartqa
PORT=5000
NODE_ENV=development
```

---

## Authentication

Currently implemented via `userId` in request body or query parameters.

**Future enhancement**: JWT token validation

```typescript
// In request headers (future)
Authorization: Bearer<jwt_token>;
```

---

## Error Handling

### HTTP Status Codes

| Code | Meaning                         |
| ---- | ------------------------------- |
| 200  | OK                              |
| 201  | Created                         |
| 400  | Bad Request                     |
| 403  | Forbidden (Unauthorized access) |
| 404  | Not Found                       |
| 409  | Conflict (Duplicate resource)   |
| 500  | Internal Server Error           |

### Error Response Format

```json
{
  "success": false,
  "error": "Error message",
  "details": "Detailed error information"
}
```

---

## Endpoints

---

### Report Generation

#### POST /api/reports/generate

Generate and save a new test report.

**Request Body**:

```json
{
  "testId": "string (required)",
  "userId": "string (required)",
  "url": "string (required)",
  "title": "string (required)",
  "description": "string (optional)",
  "metrics": {
    "performanceScore": "number (0-100, required)",
    "securityScore": "number (0-100, required)",
    "compatibilityScore": "number (0-100, required)",
    "accessibilityScore": "number (0-100, required)",
    "contentScore": "number (0-100, required)",
    "overallScore": "number (0-100, required)"
  },
  "testResult": "object (required)",
  "browsers": ["string"],
  "isPublic": "boolean (optional, default: false)"
}
```

**Response** (201 Created):

```json
{
  "success": true,
  "message": "Report generated and saved successfully",
  "data": {
    "reportId": "report_123abc",
    "url": "https://example.com",
    "title": "Example Report",
    "metrics": {
      "performanceScore": 85,
      "securityScore": 90,
      "compatibilityScore": 75,
      "accessibilityScore": 80,
      "contentScore": 88,
      "overallScore": 83.6
    },
    "createdAt": "2024-04-03T10:30:00Z"
  }
}
```

**Example Request**:

```bash
curl -X POST http://localhost:5000/api/reports/generate \
  -H "Content-Type: application/json" \
  -d '{
    "testId": "test_001",
    "userId": "user_123",
    "url": "https://example.com",
    "title": "Homepage Test",
    "description": "Initial quality assessment",
    "metrics": {
      "performanceScore": 85,
      "securityScore": 90,
      "compatibilityScore": 75,
      "accessibilityScore": 80,
      "contentScore": 88,
      "overallScore": 83.6
    },
    "testResult": {...},
    "browsers": ["chromium", "firefox", "webkit"]
  }'
```

---

### Report Retrieval

#### GET /api/reports/:id

Get a specific report by ID.

**Path Parameters**:

- `id` (string, required): Report ID

**Response** (200 OK):

```json
{
  "success": true,
  "data": {
    "_id": "mongoid123",
    "reportId": "report_123abc",
    "testId": "test_001",
    "userId": "user_123",
    "url": "https://example.com",
    "title": "Homepage Test",
    "description": "Initial quality assessment",
    "metrics": {...},
    "testResult": {...},
    "browsers": ["chromium", "firefox", "webkit"],
    "isPublic": false,
    "createdAt": "2024-04-03T10:30:00Z",
    "updatedAt": "2024-04-03T10:30:00Z"
  }
}
```

**Example Request**:

```bash
curl http://localhost:5000/api/reports/report_123abc
```

---

#### GET /api/reports

Get all reports for a user with pagination and sorting.

**Query Parameters**:

- `userId` (string, required): User ID
- `limit` (number, optional, default: 20): Results per page
- `offset` (number, optional, default: 0): Pagination offset
- `sort` (string, optional, default: "createdAt"): Sort by "createdAt" or "overallScore"

**Response** (200 OK):

```json
{
  "success": true,
  "data": {
    "reports": [
      {
        /* Report object */
      },
      {
        /* Report object */
      }
    ],
    "total": 42,
    "limit": 20,
    "offset": 0,
    "hasMore": true
  }
}
```

**Example Request**:

```bash
curl "http://localhost:5000/api/reports?userId=user_123&limit=20&offset=0&sort=createdAt"
```

---

#### GET /api/reports/test/:testId

Get all reports for a specific test.

**Path Parameters**:

- `testId` (string, required): Test ID

**Response** (200 OK):

```json
{
  "success": true,
  "data": {
    "reports": [
      {
        /* Report object */
      }
    ],
    "count": 1
  }
}
```

---

### Report Management

#### PUT /api/reports/:id

Update report metadata.

**Updatable Fields**:

- `title` (string)
- `description` (string)
- `tags` (array of strings)
- `isPublic` (boolean)

**Request Body**:

```json
{
  "userId": "string (required)",
  "title": "string (optional)",
  "description": "string (optional)",
  "tags": ["string"],
  "isPublic": "boolean (optional)"
}
```

**Response** (200 OK):

```json
{
  "success": true,
  "message": "Report updated successfully",
  "data": {
    /* Updated report object */
  }
}
```

**Example Request**:

```bash
curl -X PUT http://localhost:5000/api/reports/report_123abc \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "user_123",
    "title": "Updated Title",
    "tags": ["important", "v1.0"]
  }'
```

---

#### DELETE /api/reports/:id

Delete a report.

**Request Body**:

```json
{
  "userId": "string (required)"
}
```

**Response** (200 OK):

```json
{
  "success": true,
  "message": "Report deleted successfully"
}
```

**Example Request**:

```bash
curl -X DELETE http://localhost:5000/api/reports/report_123abc \
  -H "Content-Type: application/json" \
  -d '{"userId": "user_123"}'
```

---

### Sharing

#### POST /api/reports/:id/share

Generate a shareable token for a report.

**Request Body**:

```json
{
  "userId": "string (required)"
}
```

**Response** (200 OK):

```json
{
  "success": true,
  "message": "Share token generated successfully",
  "data": {
    "shareToken": "abc123def456",
    "shareUrl": "/share/abc123def456"
  }
}
```

---

#### GET /api/reports/share/:token

Get a shared report by token (public endpoint).

**Path Parameters**:

- `token` (string, required): Share token

**Response** (200 OK):

```json
{
  "success": true,
  "data": {
    "reportId": "report_123abc",
    "url": "https://example.com",
    "title": "Homepage Test",
    "description": "Initial quality assessment",
    "metrics": {...},
    "browsers": ["chromium", "firefox", "webkit"],
    "createdAt": "2024-04-03T10:30:00Z"
  }
}
```

**Note**: This endpoint returns only public data, excluding sensitive information.

---

#### POST /api/reports/:id/public

Make a report public.

**Request Body**:

```json
{
  "userId": "string (required)"
}
```

**Response** (200 OK):

```json
{
  "success": true,
  "message": "Report made public successfully",
  "data": {
    /* Updated report object */
  }
}
```

---

#### POST /api/reports/:id/private

Make a report private.

**Request Body**:

```json
{
  "userId": "string (required)"
}
```

**Response** (200 OK):

```json
{
  "success": true,
  "message": "Report made private successfully",
  "data": {
    /* Updated report object */
  }
}
```

---

### Statistics

#### GET /api/reports/user/:userId/stats

Get user statistics and analytics.

**Path Parameters**:

- `userId` (string, required): User ID

**Response** (200 OK):

```json
{
  "success": true,
  "data": {
    "totalReports": 42,
    "publicReports": 8,
    "privateReports": 34,
    "averageScore": 82.5,
    "topReports": [
      {
        "reportId": "report_001",
        "title": "Top Report",
        "score": 95
      }
    ]
  }
}
```

---

## Data Models

### Report Schema

```typescript
interface IReport {
  _id: ObjectId
  reportId: string (unique, indexed)
  testId: string (indexed)
  userId: string (indexed)
  url: string
  title: string
  description: string
  metrics: {
    performanceScore: number (0-100)
    securityScore: number (0-100)
    compatibilityScore: number (0-100)
    accessibilityScore: number (0-100)
    contentScore: number (0-100)
    overallScore: number (0-100)
  }
  testResult: any
  browsers: string[]
  shareToken?: string (sparse, indexed)
  isPublic: boolean (indexed)
  tags?: string[] (indexed)
  expiresAt?: Date (sparse, TTL index)
  createdAt: Date (indexed)
  updatedAt: Date
}
```

### Database Indexes

```javascript
// Unique indexes
db.reports.createIndex({ reportId: 1 }, { unique: true });

// Single field indexes
db.reports.createIndex({ userId: 1 });
db.reports.createIndex({ testId: 1 });
db.reports.createIndex({ shareToken: 1 }, { sparse: true });
db.reports.createIndex({ isPublic: 1 });
db.reports.createIndex({ createdAt: -1 });

// Compound indexes
db.reports.createIndex({ userId: 1, createdAt: -1 });
db.reports.createIndex({ testId: 1, userId: 1 });
db.reports.createIndex({ isPublic: 1, createdAt: -1 });

// TTL index (auto-delete after expiration)
db.reports.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0, sparse: true });
```

---

## Usage Examples

### JavaScript/TypeScript (Frontend)

```typescript
import { ReportAPI } from './services/reportApi';

// Generate report
const reportData = await ReportAPI.generateReport(
  'test_001',
  'user_123',
  'https://example.com',
  'Homepage Test',
  'Initial assessment',
  metrics,
  testResult,
  ['chromium', 'firefox']
);

// Get report
const report = await ReportAPI.getReport(reportData.reportId);

// Get user reports
const { reports, total } = await ReportAPI.getUserReports('user_123', 20, 0);

// Update report
await ReportAPI.updateReport(reportId, userId, {
  title: 'Updated Title',
  tags: ['important'],
});

// Share report
const { shareToken } = await ReportAPI.generateShareToken(reportId, userId);

// Delete report
await ReportAPI.deleteReport(reportId, userId);
```

### cURL Examples

See endpoint sections above for detailed cURL examples.

---

## Rate Limiting

**Planned Implementation**:

- 100 requests/minute per user
- 10 report saves/minute per user
- 1000 requests/minute per API key

---

## Performance Considerations

### Optimization Strategies

1. **Database Indexing**: All frequent query paths are indexed
2. **Pagination**: Always use limit/offset for large datasets
3. **Caching**: Consider Redis for frequently accessed reports
4. **Compression**: Use gzip for responses > 1KB
5. **Connection Pooling**: MongoDB connection pool configured

### Query Performance

```javascript
// Fast queries (indexed)
db.reports.find({ userId: 'user_123' }).sort({ createdAt: -1 });
db.reports.findOne({ reportId: 'report_123' });
db.reports.find({ isPublic: true });

// Slow queries (avoid)
db.reports.find({ $text: { $search: 'text' } });
db.reports.find({ description: /pattern/ });
```

---

## Security Considerations

### Implementation

- ✅ User ID validation on all write operations
- ✅ Owner check before update/delete
- ⏳ JWT token validation (planned)
- ⏳ Rate limiting (planned)
- ⏳ Input sanitization (planned)

### Recommendations

1. Always validate `userId` matches authenticated user
2. Use HTTPS in production
3. Implement rate limiting
4. Add request logging
5. Use environment variables for sensitive data
6. Implement audit trail for important operations

---

## Troubleshooting

### Common Issues

**Issue**: "MongoDB connection failed"

```
Solution: Ensure MongoDB is running and MONGODB_URI is correct
```

**Issue**: "Unauthorized" error on delete/update

```
Solution: Verify userId matches report owner
```

**Issue**: "Report not found"

```
Solution: Verify reportId is correct and report hasn't expired
```

---

## Migration Guide

### From Local Storage to Backend API

```typescript
// Before (Local Storage)
const reports = JSON.parse(localStorage.getItem('reports') || '[]');

// After (Backend API)
const { reports } = await ReportAPI.getUserReports(userId, 20);
```

---

## Future Enhancements

- [ ] JWT authentication
- [ ] Rate limiting middleware
- [ ] Request validation schemas
- [ ] Report versioning
- [ ] Advanced search (Elasticsearch)
- [ ] Report templates
- [ ] Batch operations
- [ ] WebSocket notifications
- [ ] Report comparison
- [ ] Export formats (PDF, Excel, CSV)

---

**API Documentation Created**: April 3, 2026
**Phase 6B Status**: ✅ COMPLETE
