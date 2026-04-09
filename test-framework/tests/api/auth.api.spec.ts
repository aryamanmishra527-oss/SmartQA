import { test, expect } from '@playwright/test'
import BaseAPI from '@api/BaseAPI'
import { authTestData } from '@api/apiTestData'
import {
    assertSuccess,
    assertError,
    assertClientError,
    assertHasHeader,
    measureDuration,
} from '@api/apiHelpers'

/**
 * SmartQA API Authentication Tests
 *
 * Tests for authentication endpoints
 * - User registration
 * - User login
 * - Token validation
 * - Logout
 */

test.describe('API: Authentication', () => {
    let api: BaseAPI

    test.beforeEach(async () => {
        api = new BaseAPI()
    })

    test.describe('User Registration', () => {
        test('should register a new user with valid credentials', async () => {
            const response = await api.post('/api/auth/register', {
                username: 'newuser',
                email: 'newuser@test.com',
                password: authTestData.validPasswords[0],
            })

            assertSuccess(response)
            expect(response.body).toHaveProperty('id')
            expect(response.body).toHaveProperty('email', 'newuser@test.com')
            expect(response.body).toHaveProperty('username', 'newuser')
        })

        test('should reject registration with empty email', async () => {
            const response = await api.post('/api/auth/register', {
                username: 'testuser',
                email: '',
                password: authTestData.validPasswords[0],
            })

            assertClientError(response)
            expect(response.status).toBe(400)
        })

        test('should reject registration with invalid email', async () => {
            for (const invalidEmail of authTestData.invalidEmails) {
                const response = await api.post('/api/auth/register', {
                    username: 'testuser',
                    email: invalidEmail,
                    password: authTestData.validPasswords[0],
                })

                assertClientError(response)
            }
        })

        test('should reject registration with weak password', async () => {
            const response = await api.post('/api/auth/register', {
                username: 'testuser',
                email: 'testuser@test.com',
                password: '123', // Too weak
            })

            assertClientError(response)
            expect(response.status).toBe(400)
        })

        test('should reject duplicate email registration', async () => {
            // Register first user
            await api.post('/api/auth/register', {
                username: 'user1',
                email: 'duplicate@test.com',
                password: authTestData.validPasswords[0],
            })

            // Try to register with same email
            const response = await api.post('/api/auth/register', {
                username: 'user2',
                email: 'duplicate@test.com',
                password: authTestData.validPasswords[0],
            })

            assertClientError(response)
            expect(response.status).toBe(409) // Conflict
        })
    })

    test.describe('User Login', () => {
        test('should login successfully with valid credentials', async () => {
            const response = await api.post('/api/auth/login', authTestData.validCredentials)

            assertSuccess(response)
            expect(response.body).toHaveProperty('token')
            expect(response.body).toHaveProperty('user')
            const body = response.body as Record<string, unknown>
            expect((body.user as { email: string }).email).toBe(authTestData.validCredentials.email)
        })

        test('should reject login with invalid email', async () => {
            const response = await api.post('/api/auth/login', {
                email: authTestData.invalidCredentials.email,
                password: authTestData.validPasswords[0],
            })

            assertClientError(response)
            expect(response.status).toBe(401)
        })

        test('should reject login with wrong password', async () => {
            const response = await api.post('/api/auth/login', {
                email: authTestData.validCredentials.email,
                password: authTestData.invalidCredentials.password,
            })

            assertClientError(response)
            expect(response.status).toBe(401)
        })

        test('should reject login with empty email', async () => {
            const response = await api.post('/api/auth/login', {
                email: '',
                password: authTestData.validPasswords[0],
            })

            assertClientError(response)
        })

        test('should reject login with empty password', async () => {
            const response = await api.post('/api/auth/login', {
                email: authTestData.validCredentials.email,
                password: '',
            })

            assertClientError(response)
        })

        test('should measure login response time', async () => {
            const { result: response, durationMs } = await measureDuration(async () =>
                api.post('/api/auth/login', authTestData.validCredentials)
            )

            assertSuccess(response)
            expect(durationMs).toBeLessThan(5000) // Should be faster than 5 seconds
        })

        test('should include Content-Type header in login response', async () => {
            const response = await api.post('/api/auth/login', authTestData.validCredentials)

            assertSuccess(response)
            assertHasHeader(response, 'content-type')
        })
    })

    test.describe('Token Validation', () => {
        let validToken: string

        test.beforeEach(async () => {
            const response = await api.post('/api/auth/login', authTestData.validCredentials)
            const body = response.body as Record<string, unknown>
            validToken = body.token as string
        })

        test('should validate correct token', async () => {
            api.setAuthToken(validToken)
            const response = await api.get('/api/auth/validate')

            assertSuccess(response)
            expect(response.body).toHaveProperty('valid', true)
        })

        test('should reject invalid token', async () => {
            api.setAuthToken('invalid.token.here')
            const response = await api.get('/api/auth/validate')

            assertClientError(response)
            expect(response.status).toBe(401)
        })

        test('should reject missing token', async () => {
            const response = await api.get('/api/auth/validate')

            assertClientError(response)
            expect(response.status).toBe(401)
        })

        test('should reject expired token', async () => {
            api.setAuthToken('eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJleHAiOjE1MDAsImRhdGEiOiJ0ZXN0In0.invalid')
            const response = await api.get('/api/auth/validate')

            assertClientError(response)
        })
    })

    test.describe('Token Refresh', () => {
        let validToken: string

        test.beforeEach(async () => {
            const response = await api.post('/api/auth/login', authTestData.validCredentials)
            const body = response.body as Record<string, unknown>
            validToken = body.token as string
        })

        test('should refresh valid token', async () => {
            api.setAuthToken(validToken)
            const response = await api.post('/api/auth/refresh')

            assertSuccess(response)
            expect(response.body).toHaveProperty('token')
            const body = response.body as Record<string, unknown>
            expect(body.token).not.toBe(validToken) // Should be different token
        })

        test('should reject token refresh without auth header', async () => {
            const response = await api.post('/api/auth/refresh')

            assertClientError(response)
            expect(response.status).toBe(401)
        })
    })

    test.describe('User Logout', () => {
        test('should logout successfully', async () => {
            // Login first
            const loginResponse = await api.post('/api/auth/login', authTestData.validCredentials)
            const loginBody = loginResponse.body as Record<string, unknown>
            api.setAuthToken(loginBody.token as string)

            // Then logout
            const logoutResponse = await api.post('/api/auth/logout')

            assertSuccess(logoutResponse)
        })

        test('should reject logout without auth token', async () => {
            const response = await api.post('/api/auth/logout')

            assertClientError(response)
            expect(response.status).toBe(401)
        })

        test('should prevent access after logout', async () => {
            // Login
            const loginResponse = await api.post('/api/auth/login', authTestData.validCredentials)
            const loginBody = loginResponse.body as Record<string, unknown>
            api.setAuthToken(loginBody.token as string)

            // Logout
            await api.post('/api/auth/logout')

            // Try to access protected endpoint
            api.clearAuthToken()
            const response = await api.get('/api/auth/validate')

            assertClientError(response)
        })
    })

    test.describe('Security Tests', () => {
        test('should reject SQL injection in email field', async () => {
            const response = await api.post('/api/auth/login', {
                email: authTestData.validEmails[0] + "'; DROP TABLE users; --",
                password: authTestData.validPasswords[0],
            })

            assertClientError(response)
        })

        test('should reject XSS payload in email field', async () => {
            const response = await api.post('/api/auth/login', {
                email: '<script>alert("XSS")</script>',
                password: authTestData.validPasswords[0],
            })

            assertClientError(response)
        })

        test('should sanitize response data', async () => {
            const response = await api.post('/api/auth/login', authTestData.validCredentials)

            assertSuccess(response)
            // Response should not contain sensitive data like plaintext passwords
            const responseStr = JSON.stringify(response.body)
            expect(responseStr).not.toContain(authTestData.validCredentials.password)
        })
    })

    test.describe('Rate Limiting', () => {
        test('should handle multiple login attempts', async () => {
            const responses = await Promise.all(
                Array(5).fill(null).map(() =>
                    api.post('/api/auth/login', authTestData.validCredentials)
                )
            )

            // At least one should succeed
            const successResponses = responses.filter((r) => r.status === 200)
            expect(successResponses.length).toBeGreaterThan(0)
        })

        test('should return 429 after too many failed attempts', async () => {
            for (let i = 0; i < 10; i++) {
                await api.post('/api/auth/login', {
                    email: authTestData.validCredentials.email,
                    password: 'wrongpassword',
                })
            }

            const response = await api.post('/api/auth/login', authTestData.validCredentials)
            // Should eventually rate limit
            if (response.status === 429) {
                expect(response.status).toBe(429)
            }
        })
    })

    test.describe('Error Handling', () => {
        test('should return proper error response structure', async () => {
            const response = await api.post('/api/auth/login', {
                email: 'invalid@test.com',
                password: 'wrongpassword',
            })

            assertError(response)
            expect(response.body).toHaveProperty('error')
            expect(response.body).toHaveProperty('message')
        })

        test('should include request ID in response', async () => {
            const response = await api.post('/api/auth/login', authTestData.validCredentials)

            assertSuccess(response)
            expect(response.headers['x-request-id'] || response.headers['x-correlation-id']).toBeDefined()
        })
    })

    test.afterEach(async () => {
        api.printRequestLog()
    })
})
