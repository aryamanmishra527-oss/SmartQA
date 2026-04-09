/**
 * SmartQA API Test Data
 *
 * Comprehensive test data for API testing
 * Includes valid, invalid, and edge case data
 */

// ============================================
// Authentication Test Data
// ============================================

export const authTestData = {
    validCredentials: {
        email: 'admin@test.com',
        password: 'AdminPassword123!',
    },
    invalidCredentials: {
        email: 'invalid@test.com',
        password: 'WrongPassword123!',
    },
    validEmails: [
        'admin@test.com',
        'user@test.com',
        'guest@test.com',
        'team@smartqa.com',
        'test.user@example.com',
    ],
    invalidEmails: [
        'notanemail',
        'missing@domain',
        '@nodomain.com',
        'spaces in@email.com',
        'double@@email.com',
        '',
    ],
    validPasswords: [
        'SecurePass123!',
        'Myp@ssw0rd',
        'Test#2024Pass',
        'Complex!Pass$123',
        'ValidPass@2024',
    ],
    invalidPasswords: [
        '123', // Too short
        'nouppercasse123!', // No uppercase
        'NOLOWERCASE123!', // No lowercase
        'NoNumbers!', // No numbers
        'NoSpecial123', // No special character
        '',
    ],
}

// ============================================
// Test Run Test Data
// ============================================

export const testRunTestData = {
    validPayload: {
        name: 'Smoke Test Run',
        projectId: '507f1f77bcf86cd799439011',
        description: 'Basic smoke tests',
        tags: ['smoke', 'regression'],
    },
    invalidPayload: {
        name: '', // Empty name
        projectId: 'invalid-id', // Invalid project ID
    },
    missingFieldsPayload: {
        description: 'Missing required fields',
        tags: ['test'],
    },
    edgeCases: {
        veryLongName: 'A'.repeat(500),
        specialCharactersName: 'Test @#$%^&*() Run!',
        unicodeName: '测试运行 テスト実行 तेस्ट रन',
        emptyDescription: '',
        manyTags: Array.from({ length: 100 }, (_, i) => `tag-${i}`),
    },
    statuses: ['pending', 'running', 'completed', 'failed', 'cancelled'],
}

// ============================================
// Test Result Test Data
// ============================================

export const testResultTestData = {
    validPayload: {
        testRunId: '507f1f77bcf86cd799439011',
        testId: '507f1f77bcf86cd799439012',
        testName: 'Login Test',
        status: 'passed',
        duration: 1500,
        startedAt: new Date().toISOString(),
        completedAt: new Date().toISOString(),
    },
    failedTest: {
        testRunId: '507f1f77bcf86cd799439011',
        testId: '507f1f77bcf86cd799439012',
        testName: 'Login Test',
        status: 'failed',
        duration: 2500,
        startedAt: new Date().toISOString(),
        completedAt: new Date().toISOString(),
        error: {
            message: 'AssertionError: expected false to be true',
            stack: 'at Context.<anonymous> (tests/auth.spec.ts:15:10)',
        },
    },
    flakyTest: {
        testRunId: '507f1f77bcf86cd799439011',
        testId: '507f1f77bcf86cd799439012',
        testName: 'Flaky Test',
        status: 'flaky',
        duration: 3000,
        startedAt: new Date().toISOString(),
        completedAt: new Date().toISOString(),
    },
    skippedTest: {
        testRunId: '507f1f77bcf86cd799439011',
        testId: '507f1f77bcf86cd799439012',
        testName: 'Skipped Test',
        status: 'skipped',
        duration: 0,
        startedAt: new Date().toISOString(),
    },
    resultStatuses: ['passed', 'failed', 'skipped', 'flaky'],
}

// ============================================
// Analytics Test Data
// ============================================

export const analyticsTestData = {
    expectedMetrics: {
        totalTests: 100,
        passedTests: 85,
        failedTests: 10,
        skippedTests: 5,
        flakyTests: 2,
        passRate: 85,
        failureRate: 10,
        averageDuration: 1500,
        executionTime: 150000,
    },
    trendRanges: ['week', 'month', 'year'],
    reportTypes: ['executive', 'technical', 'trend', 'comparison'],
    exportFormats: ['pdf', 'json', 'csv'],
}

// ============================================
// Project Test Data
// ============================================

export const projectTestData = {
    validPayload: {
        name: 'E2E Testing Project',
        description: 'End-to-end testing for SmartQA',
        key: 'E2E',
    },
    invalidPayload: {
        name: '',
        key: '',
    },
    missingFieldsPayload: {
        description: 'Missing required fields',
    },
    validKeys: ['TEST', 'E2E', 'API', 'PERF', 'SEC'],
    invalidKeys: ['123', 'te st', '@#$%', ''],
}

// ============================================
// User Test Data
// ============================================

export const userTestData = {
    validPayload: {
        username: 'testuser',
        email: 'testuser@smartqa.com',
        password: 'SecurePass123!',
        role: 'user',
    },
    adminPayload: {
        username: 'adminuser',
        email: 'admin@smartqa.com',
        password: 'AdminPass123!',
        role: 'admin',
    },
    invalidPayload: {
        username: '',
        email: 'invalid',
        password: '123',
    },
    roles: ['admin', 'user', 'guest', 'viewer'],
    usernames: {
        valid: [
            'testuser',
            'admin_user',
            'user.name',
            'user123',
            'test_user_2024',
        ],
        invalid: ['', '   ', 'user with spaces', '@invalid', '123only'],
    },
}

// ============================================
// Pagination Test Data
// ============================================

export const paginationTestData = {
    validPages: [
        { page: 1, limit: 10 },
        { page: 2, limit: 20 },
        { page: 5, limit: 50 },
        { page: 1, limit: 100 },
    ],
    invalidPages: [
        { page: 0, limit: 10 }, // Page starts at 1
        { page: -1, limit: 10 },
        { page: 1, limit: 0 },
        { page: 1, limit: -10 },
        { page: 'invalid', limit: 10 },
    ],
    edgeCases: {
        maxLimit: 1000,
        minLimit: 1,
        largePageNumber: 999999,
    },
}

// ============================================
// Sorting Test Data
// ============================================

export const sortingTestData = {
    validSortFields: [
        'name',
        'createdAt',
        'updatedAt',
        'status',
        'duration',
        'passRate',
    ],
    validSortOrders: ['asc', 'desc'],
    invalidSortFields: ['invalid_field', 'password', '__proto__'],
    invalidSortOrders: ['ascending', 'descending', ''],
}

// ============================================
// Filtering Test Data
// ============================================

export const filteringTestData = {
    validFilters: {
        status: 'completed',
        projectId: '507f1f77bcf86cd799439011',
        dateRange: {
            startDate: '2024-01-01',
            endDate: '2024-12-31',
        },
        tags: ['smoke', 'regression'],
    },
    invalidFilters: {
        status: 'invalid_status',
        projectId: 'not-a-valid-id',
        dateRange: {
            startDate: 'not-a-date',
            endDate: 'also-not-a-date',
        },
    },
}

// ============================================
// Security Test Data
// ============================================

export const securityTestData = {
    sqlInjectionPayloads: [
        "'; DROP TABLE users; --",
        "1' OR '1'='1",
        "admin'--",
        "1' UNION SELECT * FROM users--",
    ],
    xssPayloads: [
        '<script>alert("XSS")</script>',
        '<img src=x onerror=alert("XSS")>',
        'javascript:alert("XSS")',
        '<svg/onload=alert("XSS")>',
    ],
    commandInjectionPayloads: [
        '; ls -la',
        '| cat /etc/passwd',
        '&& rm -rf /',
        '`whoami`',
    ],
    pathTraversalPayloads: [
        '../../../etc/passwd',
        '..\\..\\..\\windows\\system32',
        'file:///etc/passwd',
        '....//....//....//etc/passwd',
    ],
}

// ============================================
// Response Test Data
// ============================================

export const responseTestData = {
    expectedStatusCodes: {
        success: [200, 201, 202, 204],
        redirect: [301, 302, 304, 307],
        clientError: [400, 401, 403, 404, 409, 422],
        serverError: [500, 502, 503, 504],
    },
    expectedHeaders: {
        contentType: 'application/json',
        authorization: 'Bearer token',
        xRequestId: 'uuid-format',
    },
    errorResponses: {
        badRequest: {
            status: 400,
            body: { error: 'Bad Request', message: 'Invalid input' },
        },
        unauthorized: {
            status: 401,
            body: { error: 'Unauthorized', message: 'Missing or invalid token' },
        },
        forbidden: {
            status: 403,
            body: { error: 'Forbidden', message: 'Access denied' },
        },
        notFound: {
            status: 404,
            body: { error: 'Not Found', message: 'Resource not found' },
        },
        internalError: {
            status: 500,
            body: { error: 'Internal Server Error', message: 'Something went wrong' },
        },
    },
}

// ============================================
// Rate Limiting Test Data
// ============================================

export const rateLimitingTestData = {
    limits: {
        perMinute: 60,
        perHour: 3600,
        perDay: 86400,
    },
    burstRequests: 100, // Number of rapid requests for burst testing
    delayBetweenRequests: 100, // ms
}

// ============================================
// Concurrent Request Test Data
// ============================================

export const concurrentTestData = {
    concurrentRequests: 10,
    maxConcurrentRequests: 100,
    testDuration: 5000, // 5 seconds
}

// ============================================
// Payload Size Test Data
// ============================================

export const payloadSizeTestData = {
    largePayload: {
        description: 'Very large test data payload',
        data: 'x'.repeat(10000), // 10KB
    },
    hugePayload: {
        description: 'Huge test data payload',
        data: 'x'.repeat(1000000), // 1MB
    },
    maxAllowedSize: 50000000, // 50MB
}

// ============================================
// Time-Related Test Data
// ============================================

export const timeTestData = {
    timeouts: {
        short: 1000, // 1 second
        medium: 5000, // 5 seconds
        long: 30000, // 30 seconds
    },
    timestamps: {
        past: new Date(Date.now() - 86400000).toISOString(), // 24h ago
        current: new Date().toISOString(),
        future: new Date(Date.now() + 86400000).toISOString(), // 24h from now
    },
    dateRanges: [
        { startDate: '2024-01-01', endDate: '2024-12-31' },
        { startDate: '2020-01-01', endDate: '2024-12-31' },
        { startDate: '2024-01-01', endDate: new Date().toISOString() },
    ],
}

// ============================================
// Mock Response Data
// ============================================

export const mockResponseData = {
    testRun: {
        id: '507f1f77bcf86cd799439011',
        name: 'Sample Test Run',
        status: 'completed',
        totalTests: 100,
        passedTests: 95,
        failedTests: 5,
        duration: 300000,
        createdAt: new Date().toISOString(),
    },
    testResult: {
        id: '507f1f77bcf86cd799439012',
        testName: 'Login Test',
        status: 'passed',
        duration: 1500,
        createdAt: new Date().toISOString(),
    },
    analytics: {
        passRate: 95,
        failureRate: 5,
        averageDuration: 1500,
        totalExecutionTime: 150000,
    },
}

export default {
    authTestData,
    testRunTestData,
    testResultTestData,
    analyticsTestData,
    projectTestData,
    userTestData,
    paginationTestData,
    sortingTestData,
    filteringTestData,
    securityTestData,
    responseTestData,
    rateLimitingTestData,
    concurrentTestData,
    payloadSizeTestData,
    timeTestData,
    mockResponseData,
}
