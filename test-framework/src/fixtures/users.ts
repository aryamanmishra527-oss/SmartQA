/**
 * Test Users & Credentials
 *
 * Centralized location for all test user data
 * Used across all test scenarios
 */

export interface TestUser {
    email: string
    password: string
    firstName?: string
    lastName?: string
    role?: string
}

export interface TestCredentials {
    admin: TestUser
    user: TestUser
    guest: TestUser
    invalidUser: TestUser
    lockedUser?: TestUser
}

/**
 * Default test users
 * These users should be created during test setup
 */
export const testUsers: TestCredentials = {
    // Admin user with full permissions
    admin: {
        email: 'admin@smartqa.local',
        password: 'Admin123!SmartQA',
        firstName: 'Admin',
        lastName: 'User',
        role: 'admin',
    },

    // Regular user with standard permissions
    user: {
        email: 'user@smartqa.local',
        password: 'User123!SmartQA',
        firstName: 'Test',
        lastName: 'User',
        role: 'user',
    },

    // Guest user with limited permissions
    guest: {
        email: 'guest@smartqa.local',
        password: 'Guest123!SmartQA',
        firstName: 'Guest',
        lastName: 'User',
        role: 'guest',
    },

    // Invalid user for negative testing
    invalidUser: {
        email: 'invalid@smartqa.local',
        password: 'WrongPassword123!',
        firstName: 'Invalid',
        lastName: 'User',
    },

    // Locked user (optional - for account lock testing)
    lockedUser: {
        email: 'locked@smartqa.local',
        password: 'Locked123!SmartQA',
        firstName: 'Locked',
        lastName: 'User',
    },
}

/**
 * Test data for various scenarios
 */
export const testData = {
    // Valid credentials
    validEmail: 'user@smartqa.local',
    validPassword: 'User123!SmartQA',

    // Invalid credentials for testing
    invalidEmails: [
        'notanemail',
        'test@',
        '@example.com',
        'test @example.com',
        '',
    ],

    invalidPasswords: [
        '',
        '123',
        'NoUpperCase123!',
        'nolowercase123!',
        'NoNumber!',
        'NoSpecial123',
    ],

    // SQL Injection attempts
    sqlInjectionAttempts: [
        "' OR '1'='1",
        "'; DROP TABLE users; --",
        "1' UNION SELECT * FROM users--",
    ],

    // XSS attempts
    xssAttempts: [
        '<script>alert("xss")</script>',
        '<img src=x onerror=alert("xss")>',
        'javascript:alert("xss")',
    ],

    // Dashboard filters
    environments: ['staging', 'production', 'dev', 'qa'],
    statuses: ['passed', 'failed', 'skipped', 'flaky'],
    browsers: ['chromium', 'firefox', 'webkit'],

    // Test scenarios
    testScenarios: {
        simpleTest: {
            name: 'Simple Passing Test',
            duration: 1000,
            status: 'passed',
        },
        flakyTest: {
            name: 'Flaky Test',
            duration: 2000,
            status: 'failed',
            failureRate: 30,
        },
        longRunningTest: {
            name: 'Long Running Test',
            duration: 30000,
            status: 'passed',
        },
    },

    // Test run data
    testRunData: {
        name: 'Nightly Test Run',
        environment: 'staging',
        browsers: ['chromium', 'firefox', 'webkit'],
        parallel: 4,
        retries: 2,
    },

    // Error messages
    errorMessages: {
        invalidCredentials: 'Invalid email or password',
        userNotFound: 'User not found',
        accountLocked: 'Account is locked',
        sessionExpired: 'Your session has expired',
        networkError: 'Network connection error',
        serverError: 'Server error occurred',
    },

    // Success messages
    successMessages: {
        loginSuccess: 'Successfully logged in',
        testRunStarted: 'Test run started successfully',
        testRunCompleted: 'Test run completed',
        settingsSaved: 'Settings saved successfully',
    },
}

/**
 * Get test user by role
 */
export function getTestUserByRole(role: string): TestUser | undefined {
    switch (role.toLowerCase()) {
        case 'admin':
            return testUsers.admin
        case 'user':
            return testUsers.user
        case 'guest':
            return testUsers.guest
        default:
            return undefined
    }
}

/**
 * Get test user for login
 */
export function getLoginCredentials(userType: 'admin' | 'user' | 'guest' | 'invalid' = 'user') {
    switch (userType) {
        case 'admin':
            return { email: testUsers.admin.email, password: testUsers.admin.password }
        case 'user':
            return { email: testUsers.user.email, password: testUsers.user.password }
        case 'guest':
            return { email: testUsers.guest.email, password: testUsers.guest.password }
        case 'invalid':
            return { email: testUsers.invalidUser.email, password: testUsers.invalidUser.password }
        default:
            return { email: testUsers.user.email, password: testUsers.user.password }
    }
}

/**
 * Generate random test email
 */
export function generateTestEmail(): string {
    const timestamp = Date.now()
    return `test.user.${timestamp}@smartqa.local`
}

/**
 * Generate random test username
 */
export function generateTestUsername(): string {
    const timestamp = Date.now()
    return `testuser_${timestamp}`
}
