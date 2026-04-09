import { APIResponse } from './BaseAPI'

/**
 * SmartQA API Test Helpers
 *
 * Utility functions for API testing
 * - Request builders
 * - Response validators
 * - Common assertions
 * - Test data generators
 */

/**
 * Assert response is successful (2xx status)
 */
export function assertSuccess(response: APIResponse): void {
    if (response.status < 200 || response.status >= 300) {
        throw new Error(
            `Expected successful response (2xx), got ${response.status}. Body: ${JSON.stringify(response.body)}`
        )
    }
}

/**
 * Assert response has error (4xx or 5xx status)
 */
export function assertError(response: APIResponse): void {
    if (response.status < 400) {
        throw new Error(
            `Expected error response (4xx/5xx), got ${response.status}. Body: ${JSON.stringify(response.body)}`
        )
    }
}

/**
 * Assert response is client error (4xx status)
 */
export function assertClientError(response: APIResponse): void {
    if (response.status < 400 || response.status >= 500) {
        throw new Error(
            `Expected client error (4xx), got ${response.status}. Body: ${JSON.stringify(response.body)}`
        )
    }
}

/**
 * Assert response is server error (5xx status)
 */
export function assertServerError(response: APIResponse): void {
    if (response.status < 500) {
        throw new Error(
            `Expected server error (5xx), got ${response.status}. Body: ${JSON.stringify(response.body)}`
        )
    }
}

/**
 * Assert response body is JSON
 */
export function assertIsJSON(response: APIResponse): void {
    try {
        if (typeof response.body === 'string') {
            JSON.parse(response.body)
        }
    } catch (error) {
        throw new Error(`Response body is not valid JSON: ${response.body}`)
    }
}

/**
 * Assert response contains specific header
 */
export function assertHasHeader(response: APIResponse, headerName: string): void {
    const lowerHeaders = Object.keys(response.headers).map((k) => k.toLowerCase())
    if (!lowerHeaders.includes(headerName.toLowerCase())) {
        throw new Error(
            `Expected header '${headerName}' not found. Available headers: ${Object.keys(response.headers).join(', ')}`
        )
    }
}

/**
 * Assert response header value
 */
export function assertHeaderValue(
    response: APIResponse,
    headerName: string,
    expectedValue: string
): void {
    const headerKey = Object.keys(response.headers).find(
        (k) => k.toLowerCase() === headerName.toLowerCase()
    )

    if (!headerKey) {
        throw new Error(`Header '${headerName}' not found in response`)
    }

    const actualValue = response.headers[headerKey]
    if (actualValue !== expectedValue) {
        throw new Error(
            `Header '${headerName}' expected '${expectedValue}', got '${actualValue}'`
        )
    }
}

/**
 * Assert response contains array
 */
export function assertIsArray(response: APIResponse): void {
    if (!Array.isArray(response.body)) {
        throw new Error(`Expected response body to be an array, got ${typeof response.body}`)
    }
}

/**
 * Assert response array length
 */
export function assertArrayLength(response: APIResponse, expectedLength: number): void {
    if (!Array.isArray(response.body)) {
        throw new Error(`Response body is not an array`)
    }

    if (response.body.length !== expectedLength) {
        throw new Error(
            `Expected array length ${expectedLength}, got ${response.body.length}`
        )
    }
}

/**
 * Assert response array is not empty
 */
export function assertArrayNotEmpty(response: APIResponse): void {
    if (!Array.isArray(response.body)) {
        throw new Error(`Response body is not an array`)
    }

    if (response.body.length === 0) {
        throw new Error(`Expected non-empty array, but got empty array`)
    }
}

/**
 * Assert array contains object with field value
 */
export function assertArrayContainsFieldValue(
    response: APIResponse,
    fieldName: string,
    expectedValue: unknown
): void {
    if (!Array.isArray(response.body)) {
        throw new Error(`Response body is not an array`)
    }

    const found = response.body.some((item) => item[fieldName] === expectedValue)

    if (!found) {
        throw new Error(
            `Array does not contain object with ${fieldName}='${expectedValue}'`
        )
    }
}

/**
 * Assert response matches schema
 */
export function assertMatchesSchema(
    response: APIResponse,
    schema: Record<string, string>
): void {
    if (typeof response.body !== 'object' || Array.isArray(response.body)) {
        throw new Error('Response body is not an object')
    }

    for (const [field, expectedType] of Object.entries(schema)) {
        const actualType = typeof response.body[field]

        if (actualType !== expectedType) {
            throw new Error(
                `Field '${field}' expected type '${expectedType}', got '${actualType}'`
            )
        }
    }
}

/**
 * Assert response time is within acceptable range
 */
export function assertResponseTime(
    _response: APIResponse,
    maxTimeMs: number,
    actualTimeMs: number
): void {
    if (actualTimeMs > maxTimeMs) {
        throw new Error(
            `Response time ${actualTimeMs}ms exceeded maximum ${maxTimeMs}ms`
        )
    }
}

/**
 * Wait for response with specific condition
 */
export async function waitForCondition(
    fn: () => Promise<boolean>,
    maxWaitMs: number = 10000,
    intervalMs: number = 100
): Promise<void> {
    const startTime = Date.now()

    while (Date.now() - startTime < maxWaitMs) {
        if (await fn()) {
            return
        }

        await new Promise((resolve) => setTimeout(resolve, intervalMs))
    }

    throw new Error(`Condition not met within ${maxWaitMs}ms`)
}

/**
 * Extract field from response
 */
export function extractField(response: APIResponse, fieldPath: string): unknown {
    const parts = fieldPath.split('.')
    let current: unknown = response.body

    for (const part of parts) {
            if (
                current &&
                typeof current === 'object' &&
                !Array.isArray(current) &&
                Object.prototype.hasOwnProperty.call(current, part)
            ) {
                current = (current as Record<string, unknown>)[part]
            } else {
                return undefined
            }
    }

    return current
}

/**
 * Extract multiple fields from response
 */
export function extractFields(
    response: APIResponse,
    fieldPaths: string[]
): Record<string, unknown> {
    const result: Record<string, unknown> = {}

    for (const fieldPath of fieldPaths) {
        result[fieldPath] = extractField(response, fieldPath)
    }

    return result
}

/**
 * Compare two responses
 */
export function compareResponses(
    response1: APIResponse,
    response2: APIResponse
): {
    statusMatch: boolean
    bodyMatch: boolean
    headersMatch: boolean
} {
    return {
        statusMatch: response1.status === response2.status,
        bodyMatch: JSON.stringify(response1.body) === JSON.stringify(response2.body),
        headersMatch: JSON.stringify(response1.headers) === JSON.stringify(response2.headers),
    }
}

/**
 * Build query string
 */
export function buildQueryString(params: Record<string, unknown>): string {
    const queryParts = Object.entries(params)
        .filter(([, value]) => value !== undefined && value !== null)
        .map(([key, value]) => {
            if (Array.isArray(value)) {
                return value
                    .map((v) =>
                        typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean'
                            ? `${encodeURIComponent(key)}=${encodeURIComponent(String(v))}`
                            : ''
                    )
                    .filter(Boolean)
                    .join('&')
            }
            if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
                return `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`
            }
            return ''
        })
        .filter(Boolean)

    return queryParts.join('&')
}

/**
 * Generate random string
 */
export function generateRandomString(length: number = 10): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
    let result = ''

    for (let i = 0; i < length; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length))
    }

    return result
}

/**
 * Generate random email
 */
export function generateRandomEmail(): string {
    return `test-${generateRandomString()}@example.com`
}

/**
 * Generate random ID (MongoDB ObjectId format)
 */
export function generateRandomId(): string {
    return '507f' + '1f77bcf86cd7' + Math.random().toString(36).substr(2, 9)
}

/**
 * Generate test payload
 */
export function generateTestPayload(
    base: Record<string, unknown>,
    overrides?: Record<string, unknown>
): Record<string, unknown> {
    return {
        ...base,
        ...overrides,
        id: generateRandomId(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    }
}

/**
 * Clone and modify response
 */
export function cloneAndModifyResponse(
    response: APIResponse,
    modifications: Record<string, unknown>
): APIResponse {
    return {
        ...response,
        body: {
            ...(typeof response.body === 'object' ? response.body : {}),
            ...modifications,
        },
    }
}

/**
 * Retry request with exponential backoff
 */
export async function retryWithBackoff<T>(
    fn: () => Promise<T>,
    maxRetries: number = 3,
    initialDelayMs: number = 100
): Promise<T> {
    let lastError: Error | undefined

    for (let i = 0; i < maxRetries; i++) {
        try {
            return await fn()
        } catch (error) {
            lastError = error as Error
            const delayMs = initialDelayMs * Math.pow(2, i)
            await new Promise((resolve) => setTimeout(resolve, delayMs))
        }
    }

    throw lastError || new Error('Max retries reached')
}

/**
 * Format response for logging
 */
export function formatResponseForLogging(response: APIResponse): string {
    return `
Status: ${response.status}
Headers: ${JSON.stringify(response.headers, null, 2)}
Body: ${JSON.stringify(response.body, null, 2)}
${response.error ? `Error: ${response.error.message}` : ''}
  `.trim()
}

/**
 * Validate response structure
 */
export function validateResponseStructure(
    response: APIResponse,
    expectedStructure: Record<string, unknown>
): boolean {
    if (typeof response.body !== 'object' || Array.isArray(response.body)) {
        return false
    }

    for (const [key, expectedType] of Object.entries(expectedStructure)) {
        if (!(key in response.body)) {
            return false
        }

        const actualType = typeof response.body[key]
        if (expectedType === 'any' || actualType === expectedType) {
            continue
        }

        if (expectedType === 'array' && Array.isArray(response.body[key])) {
            continue
        }

        return false
    }

    return true
}

/**
 * Create authorization header
 */
export function createAuthHeader(token: string): Record<string, string> {
    return {
        'Authorization': `Bearer ${token}`,
    }
}

/**
 * Measure request duration
 */
export async function measureDuration<T>(fn: () => Promise<T>): Promise<{ result: T; durationMs: number }> {
    const startTime = Date.now()
    const result = await fn()
    const durationMs = Date.now() - startTime

    return { result, durationMs }
}

export default {
    assertSuccess,
    assertError,
    assertClientError,
    assertServerError,
    assertIsJSON,
    assertHasHeader,
    assertHeaderValue,
    assertIsArray,
    assertArrayLength,
    assertArrayNotEmpty,
    assertArrayContainsFieldValue,
    assertMatchesSchema,
    assertResponseTime,
    waitForCondition,
    extractField,
    extractFields,
    compareResponses,
    buildQueryString,
    generateRandomString,
    generateRandomEmail,
    generateRandomId,
    generateTestPayload,
    cloneAndModifyResponse,
    retryWithBackoff,
    formatResponseForLogging,
    validateResponseStructure,
    createAuthHeader,
    measureDuration,
}
