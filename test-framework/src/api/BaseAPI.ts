import request from 'supertest'

/**
 * SmartQA BaseAPI
 *
 * HTTP client wrapper using Supertest for API testing
 * Provides common functionality for all API interactions:
 * - Request/response handling
 * - Error handling
 * - Logging
 * - Authentication
 * - Retry logic
 * - Validation
 */

export interface RequestOptions {
    method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH'
    endpoint: string
    data?: Record<string, unknown>
    headers?: Record<string, string>
    query?: Record<string, unknown>
    timeout?: number
    retries?: number
}

export interface APIResponse {
    status: number
    body: Record<string, unknown> | Record<string, unknown>[]
    headers: Record<string, unknown>
    error?: Error
}

export class BaseAPI {
    private baseURL: string
    // Using unknown due to SuperTest type mismatch with supertest's TestAgent
    private agent: unknown
    private defaultHeaders: Record<string, string> = {
        'Content-Type': 'application/json',
    }
    private authToken?: string
    private requestLog: object[] = []
    private timeout: number = 10000

    /**
     * Initialize BaseAPI
     * @param baseURL - API base URL (e.g., 'http://localhost:5000')
     */
    constructor(baseURL: string = process.env.API_BASE_URL || 'http://localhost:5000') {
        this.baseURL = baseURL
    this.agent = request(baseURL)
    }

    /**
     * Set authentication token
     * @param token - JWT or Bearer token
     */
    setAuthToken(token: string): void {
        this.authToken = token
        this.defaultHeaders['Authorization'] = `Bearer ${token}`
    }

    /**
     * Clear authentication token
     */
    clearAuthToken(): void {
        this.authToken = undefined
        delete this.defaultHeaders['Authorization']
    }

    /**
     * Get current auth token
     */
    getAuthToken(): string | undefined {
        return this.authToken
    }

    /**
     * Set custom header
     * @param key - Header key
     * @param value - Header value
     */
    setHeader(key: string, value: string): void {
        this.defaultHeaders[key] = value
    }

    /**
     * Remove custom header
     * @param key - Header key
     */
    removeHeader(key: string): void {
        delete this.defaultHeaders[key]
    }

    /**
     * Get headers (including auth if set)
     */
    getHeaders(): Record<string, string> {
        return { ...this.defaultHeaders }
    }

    /**
     * Perform GET request
     * @param endpoint - API endpoint
     * @param options - Additional request options
     */
    async get(endpoint: string, options?: Partial<RequestOptions>): Promise<APIResponse> {
        return this.request({
            method: 'GET',
            endpoint,
            ...options,
        })
    }

    /**
     * Perform POST request
     * @param endpoint - API endpoint
     * @param data - Request body
     * @param options - Additional request options
     */
    async post(
        endpoint: string,
    data?: Record<string, unknown>,
        options?: Partial<RequestOptions>
    ): Promise<APIResponse> {
        return this.request({
            method: 'POST',
            endpoint,
            data,
            ...options,
        })
    }

    /**
     * Perform PUT request
     * @param endpoint - API endpoint
     * @param data - Request body
     * @param options - Additional request options
     */
    async put(
        endpoint: string,
    data?: Record<string, unknown>,
        options?: Partial<RequestOptions>
    ): Promise<APIResponse> {
        return this.request({
            method: 'PUT',
            endpoint,
            data,
            ...options,
        })
    }

    /**
     * Perform PATCH request
     * @param endpoint - API endpoint
     * @param data - Request body
     * @param options - Additional request options
     */
    async patch(
        endpoint: string,
    data?: Record<string, unknown>,
        options?: Partial<RequestOptions>
    ): Promise<APIResponse> {
        return this.request({
            method: 'PATCH',
            endpoint,
            data,
            ...options,
        })
    }

    /**
     * Perform DELETE request
     * @param endpoint - API endpoint
     * @param options - Additional request options
     */
    async delete(endpoint: string, options?: Partial<RequestOptions>): Promise<APIResponse> {
        return this.request({
            method: 'DELETE',
            endpoint,
            ...options,
        })
    }

    /**
     * Main request handler
     * Handles all HTTP methods and common logic
     */
    private async request(options: RequestOptions): Promise<APIResponse> {
        const {
            method = 'GET',
            endpoint,
            data,
            headers,
            query,
            timeout = this.timeout,
            retries = 0,
        } = options

    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- Supertest agent type is not compatible, safe in test context
    let req = (this.agent as any)[method.toLowerCase()](endpoint)

        // Apply default headers
        Object.entries(this.getHeaders()).forEach(([key, value]) => {
            req = req.set(key, value)
        })

        // Apply custom headers
        if (headers) {
            Object.entries(headers).forEach(([key, value]) => {
                req = req.set(key, value)
            })
        }

        // Apply query parameters
        if (query) {
            req = req.query(query)
        }

        // Set timeout
        req = req.timeout(timeout)

        // Send data if provided
        if (data) {
            req = req.send(data)
        }

        try {
            // Log request
            this.logRequest({
                method,
                endpoint,
                headers: this.getHeaders(),
                data,
                query,
            })

            // Execute request
            const response = await req

            // Log response
            this.logResponse({
                status: response.status,
                body: response.body,
                headers: response.headers,
            })

            return {
                status: response.status,
                body: response.body,
                headers: response.headers,
            }
    } catch (error: unknown) {
            // Handle retry logic
            if (retries > 0) {

                return this.request({
                    ...options,
                    retries: retries - 1,
                })
            }

            // Log error
            let errMsg = 'Unknown error', errStatus = 500, errBody = { error: 'Unknown error' }, errHeaders = {}
            if (typeof error === 'object' && error !== null) {
                // @ts-expect-error error.message is not guaranteed on unknown
                errMsg = error.message || errMsg
                // @ts-expect-error error.status is not guaranteed on unknown
                errStatus = error.status || errStatus
                // @ts-expect-error error.response?.body is not guaranteed on unknown
                errBody = error.response?.body || { error: errMsg }
                // @ts-expect-error error.response?.headers is not guaranteed on unknown
                errHeaders = error.response?.headers || {}
            }
            this.logError({
                method,
                endpoint,
                error: errMsg,
                status: errStatus,
            })
            return {
                status: errStatus,
                body: errBody,
                headers: errHeaders,
                error: error instanceof Error ? error : undefined,
            }
        }
    }

    /**
     * Assert response status
     * @param response - API response
     * @param expectedStatus - Expected HTTP status code
     */
    assertStatus(response: APIResponse, expectedStatus: number): void {
        if (response.status !== expectedStatus) {
            throw new Error(
                `Expected status ${expectedStatus}, got ${response.status}. Response: ${JSON.stringify(response.body)}`
            )
        }
    }

    /**
     * Assert response has required fields
     * @param response - API response
     * @param fields - Required field names
     */
    assertHasFields(response: APIResponse, fields: string[]): void {
        if (typeof response.body !== 'object' || Array.isArray(response.body)) {
            throw new Error('Response body is not an object')
        }

        const missingFields = fields.filter((field) => !(field in response.body))
        if (missingFields.length > 0) {
            throw new Error(`Missing required fields: ${missingFields.join(', ')}`)
        }
    }

    /**
     * Assert response field value
     * @param response - API response
     * @param field - Field name
     * @param expectedValue - Expected value
     */
    assertFieldValue(response: APIResponse, field: string, expectedValue: unknown): void {
        if (typeof response.body !== 'object' || Array.isArray(response.body)) {
            throw new Error('Response body is not an object')
        }

        const actualValue = response.body[field]
        if (actualValue !== expectedValue) {
            throw new Error(
                `Field '${field}' expected to be '${expectedValue}', got '${actualValue}'`
            )
        }
    }

    /**
     * Assert response contains value
     * @param response - API response
     * @param value - Value to search for
     */
    assertContains(response: APIResponse, value: unknown): void {
        const responseStr = JSON.stringify(response.body)
        if (!responseStr.includes(JSON.stringify(value))) {
            throw new Error(`Response does not contain value: ${JSON.stringify(value)}`)
        }
    }

    /**
     * Wait for condition (polling)
     * Useful for eventual consistency testing
     */
    async waitFor(
        fn: () => Promise<boolean>,
        maxWaitTime: number = 10000,
        checkInterval: number = 100
    ): Promise<void> {
        const startTime = Date.now()

        while (Date.now() - startTime < maxWaitTime) {
            if (await fn()) {
                return
            }
            await new Promise((resolve) => setTimeout(resolve, checkInterval))
        }

        throw new Error(`Timeout waiting for condition (${maxWaitTime}ms)`)
    }

    /**
     * Get request log
     */
    getRequestLog(): object[] {
        return this.requestLog
    }

    /**
     * Clear request log
     */
    clearRequestLog(): void {
        this.requestLog = []
    }

    /**
     * Private: Log request
     */
    private logRequest(data: object): void {
        this.requestLog.push({
            type: 'REQUEST',
            timestamp: new Date().toISOString(),
            ...data,
        })
    }

    /**
     * Private: Log response
     */
    private logResponse(data: object): void {
        this.requestLog.push({
            type: 'RESPONSE',
            timestamp: new Date().toISOString(),
            ...data,
        })
    }

    /**
     * Private: Log error
     */
    private logError(data: object): void {
        this.requestLog.push({
            type: 'ERROR',
            timestamp: new Date().toISOString(),
            ...data,
        })
    }

    /**
     * Get base URL
     */
    getBaseURL(): string {
        return this.baseURL
    }

    /**
     * Set timeout
     */
    setTimeout(ms: number): void {
        this.timeout = ms
    }

    /**
     * Get timeout
     */
    getTimeout(): number {
        return this.timeout
    }

    /**
     * Print request log (for debugging)
     */
    printRequestLog(): void {

    this.requestLog.forEach((_entry) => {

        })

    }
}

/**
 * Create API instance
 * Convenience function for creating BaseAPI instances
 */
export function createAPI(baseURL?: string): BaseAPI {
    return new BaseAPI(baseURL)
}

export default BaseAPI
