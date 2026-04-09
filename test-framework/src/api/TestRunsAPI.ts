import BaseAPI, { APIResponse } from './BaseAPI'

/**
 * SmartQA TestRunsAPI
 *
 * API client for Test Runs endpoints
 * Handles CRUD operations for test runs
 */

export interface TestRun {
    id: string
    name: string
    status: 'pending' | 'running' | 'completed' | 'failed'
    projectId: string
    totalTests: number
    passedTests: number
    failedTests: number
    skippedTests: number
    duration: number
    startedAt: string
    completedAt?: string
    createdAt: string
    updatedAt: string
}

export interface CreateTestRunPayload {
    [key: string]: unknown
    name: string
    projectId: string
    description?: string
    tags?: string[]
}

export interface UpdateTestRunPayload {
    [key: string]: unknown
    name?: string
    status?: string
    description?: string
    tags?: string[]
}

export class TestRunsAPI extends BaseAPI {
    private endpoint = '/api/test-runs'

    /**
     * Create a new test run
     */
    async createTestRun(payload: CreateTestRunPayload): Promise<APIResponse> {
        return this.post(this.endpoint, payload)
    }

    /**
     * Get all test runs
     */
    async getAllTestRuns(
        options?: {
            page?: number
            limit?: number
            status?: string
            projectId?: string
        }
    ): Promise<APIResponse> {
        return this.get(this.endpoint, { query: options })
    }

    /**
     * Get test run by ID
     */
    async getTestRun(id: string): Promise<APIResponse> {
        return this.get(`${this.endpoint}/${id}`)
    }

    /**
     * Update test run
     */
    async updateTestRun(id: string, payload: UpdateTestRunPayload): Promise<APIResponse> {
        return this.put(`${this.endpoint}/${id}`, payload)
    }

    /**
     * Delete test run
     */
    async deleteTestRun(id: string): Promise<APIResponse> {
        return this.delete(`${this.endpoint}/${id}`)
    }

    /**
     * Get test run statistics
     */
    async getTestRunStats(id: string): Promise<APIResponse> {
        return this.get(`${this.endpoint}/${id}/stats`)
    }

    /**
     * Get test results for a run
     */
    async getTestResults(id: string, options?: { page?: number; limit?: number }): Promise<APIResponse> {
        return this.get(`${this.endpoint}/${id}/results`, { query: options })
    }

    /**
     * Start test run
     */
    async startTestRun(id: string): Promise<APIResponse> {
        return this.post(`${this.endpoint}/${id}/start`)
    }

    /**
     * Stop test run
     */
    async stopTestRun(id: string): Promise<APIResponse> {
        return this.post(`${this.endpoint}/${id}/stop`)
    }

    /**
     * Get test runs by project
     */
    async getTestRunsByProject(projectId: string, options?: { page?: number; limit?: number }): Promise<APIResponse> {
        return this.get(this.endpoint, {
            query: {
                projectId,
                ...options,
            },
        })
    }

    /**
     * Get recent test runs
     */
    async getRecentTestRuns(limit: number = 10): Promise<APIResponse> {
        return this.get(this.endpoint, {
            query: { limit },
        })
    }

    /**
     * Get test run summary
     */
    async getTestRunSummary(id: string): Promise<APIResponse> {
        return this.get(`${this.endpoint}/${id}/summary`)
    }

    /**
     * Retry failed tests
     */
    async retryFailedTests(id: string): Promise<APIResponse> {
        return this.post(`${this.endpoint}/${id}/retry-failed`)
    }

    /**
     * Generate test run report
     */
    async generateReport(id: string, format: 'json' | 'html' | 'pdf' = 'json'): Promise<APIResponse> {
        return this.get(`${this.endpoint}/${id}/report`, {
            query: { format },
        })
    }

    /**
     * Duplicate test run
     */
    async duplicateTestRun(id: string): Promise<APIResponse> {
        return this.post(`${this.endpoint}/${id}/duplicate`)
    }

    /**
     * Archive test run
     */
    async archiveTestRun(id: string): Promise<APIResponse> {
        return this.patch(`${this.endpoint}/${id}`, { status: 'archived' })
    }

    /**
     * Get test run timeline (status history)
     */
    async getTestRunTimeline(id: string): Promise<APIResponse> {
        return this.get(`${this.endpoint}/${id}/timeline`)
    }

    /**
     * Bulk create test runs
     */
    async bulkCreateTestRuns(payloads: CreateTestRunPayload[]): Promise<APIResponse> {
        return this.post(`${this.endpoint}/bulk`, { testRuns: payloads })
    }

    /**
     * Export test run data
     */
    async exportTestRun(
        id: string,
        format: 'csv' | 'json' | 'xlsx' = 'json'
    ): Promise<APIResponse> {
        return this.get(`${this.endpoint}/${id}/export`, {
            query: { format },
        })
    }

    /**
     * Compare two test runs
     */
    async compareTestRuns(id1: string, id2: string): Promise<APIResponse> {
        return this.get(`${this.endpoint}/${id1}/compare/${id2}`)
    }

    /**
     * Get test run metrics
     */
    async getMetrics(id: string): Promise<APIResponse> {
        return this.get(`${this.endpoint}/${id}/metrics`)
    }

    /**
     * Validate test run payload
     */
    async validatePayload(payload: CreateTestRunPayload): Promise<APIResponse> {
        return this.post(`${this.endpoint}/validate`, payload)
    }
}

export default TestRunsAPI
