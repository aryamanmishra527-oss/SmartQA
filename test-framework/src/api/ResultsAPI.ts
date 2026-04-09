import BaseAPI, { APIResponse } from './BaseAPI'

/**
 * SmartQA ResultsAPI
 *
 * API client for Test Results endpoints
 * Handles retrieval and analysis of test results
 */

export interface TestResult {
    id: string
    testRunId: string
    testId: string
    testName: string
    status: 'passed' | 'failed' | 'skipped' | 'flaky'
    duration: number
    startedAt: string
    completedAt: string
    error?: {
        message: string
        stack: string
    }
    screenshots?: string[]
    logs?: string[]
    metadata?: Record<string, unknown>
    createdAt: string
    updatedAt: string
}

export interface ResultFilter {
    [key: string]: unknown
    testRunId?: string
    status?: string
    testName?: string
    page?: number
    limit?: number
}

export class ResultsAPI extends BaseAPI {
    private endpoint = '/api/results'

    /**
     * Get all results
     */
    async getAllResults(filter?: ResultFilter): Promise<APIResponse> {
        return this.get(this.endpoint, { query: filter })
    }

    /**
     * Get result by ID
     */
    async getResult(id: string): Promise<APIResponse> {
        return this.get(`${this.endpoint}/${id}`)
    }

    /**
     * Get results by test run
     */
    async getResultsByTestRun(
        testRunId: string,
        options?: { page?: number; limit?: number; status?: string }
    ): Promise<APIResponse> {
        return this.get(this.endpoint, {
            query: {
                testRunId,
                ...options,
            },
        })
    }

    /**
     * Get passed results
     */
    async getPassedResults(testRunId?: string): Promise<APIResponse> {
        return this.get(this.endpoint, {
            query: {
                status: 'passed',
                testRunId,
            },
        })
    }

    /**
     * Get failed results
     */
    async getFailedResults(testRunId?: string): Promise<APIResponse> {
        return this.get(this.endpoint, {
            query: {
                status: 'failed',
                testRunId,
            },
        })
    }

    /**
     * Get skipped results
     */
    async getSkippedResults(testRunId?: string): Promise<APIResponse> {
        return this.get(this.endpoint, {
            query: {
                status: 'skipped',
                testRunId,
            },
        })
    }

    /**
     * Get flaky results
     */
    async getFlakyResults(testRunId?: string): Promise<APIResponse> {
        return this.get(this.endpoint, {
            query: {
                status: 'flaky',
                testRunId,
            },
        })
    }

    /**
     * Search results
     */
    async searchResults(
        query: string,
        options?: { page?: number; limit?: number }
    ): Promise<APIResponse> {
        return this.get(`${this.endpoint}/search`, {
            query: {
                q: query,
                ...options,
            },
        })
    }

    /**
     * Get result details with logs and screenshots
     */
    async getResultDetails(id: string): Promise<APIResponse> {
        return this.get(`${this.endpoint}/${id}/details`)
    }

    /**
     * Get result screenshot
     */
    async getResultScreenshot(id: string, index: number = 0): Promise<APIResponse> {
        return this.get(`${this.endpoint}/${id}/screenshot/${index}`)
    }

    /**
     * Get result logs
     */
    async getResultLogs(id: string): Promise<APIResponse> {
        return this.get(`${this.endpoint}/${id}/logs`)
    }

    /**
     * Create result
     */
    async createResult(payload: Partial<TestResult>): Promise<APIResponse> {
        return this.post(this.endpoint, payload)
    }

    /**
     * Update result
     */
    async updateResult(id: string, payload: Partial<TestResult>): Promise<APIResponse> {
        return this.put(`${this.endpoint}/${id}`, payload)
    }

    /**
     * Delete result
     */
    async deleteResult(id: string): Promise<APIResponse> {
        return this.delete(`${this.endpoint}/${id}`)
    }

    /**
     * Get result statistics
     */
    async getResultStats(testRunId?: string): Promise<APIResponse> {
        return this.get(`${this.endpoint}/stats`, {
            query: { testRunId },
        })
    }

    /**
     * Get pass rate
     */
    async getPassRate(testRunId?: string): Promise<APIResponse> {
        return this.get(`${this.endpoint}/stats/pass-rate`, {
            query: { testRunId },
        })
    }

    /**
     * Get flakiness rate
     */
    async getFlakinessRate(testRunId?: string): Promise<APIResponse> {
        return this.get(`${this.endpoint}/stats/flakiness-rate`, {
            query: { testRunId },
        })
    }

    /**
     * Get average duration
     */
    async getAverageDuration(testRunId?: string): Promise<APIResponse> {
        return this.get(`${this.endpoint}/stats/average-duration`, {
            query: { testRunId },
        })
    }

    /**
     * Get slowest tests
     */
    async getSlowestTests(limit: number = 10): Promise<APIResponse> {
        return this.get(`${this.endpoint}/stats/slowest`, {
            query: { limit },
        })
    }

    /**
     * Get frequently failing tests
     */
    async getFrequentlyFailingTests(limit: number = 10): Promise<APIResponse> {
        return this.get(`${this.endpoint}/stats/frequently-failing`, {
            query: { limit },
        })
    }

    /**
     * Compare results between two runs
     */
    async compareResults(testRunId1: string, testRunId2: string): Promise<APIResponse> {
        return this.get(`${this.endpoint}/compare`, {
            query: {
                run1: testRunId1,
                run2: testRunId2,
            },
        })
    }

    /**
     * Get result trend (historical data)
     */
    async getResultTrend(testId: string, days: number = 30): Promise<APIResponse> {
        return this.get(`${this.endpoint}/trend`, {
            query: {
                testId,
                days,
            },
        })
    }

    /**
     * Bulk create results
     */
    async bulkCreateResults(results: Partial<TestResult>[]): Promise<APIResponse> {
        return this.post(`${this.endpoint}/bulk`, { results })
    }

    /**
     * Export results
     */
    async exportResults(testRunId: string, format: 'csv' | 'json' = 'json'): Promise<APIResponse> {
        return this.get(`${this.endpoint}/export`, {
            query: {
                testRunId,
                format,
            },
        })
    }

    /**
     * Get result summary
     */
    async getResultSummary(testRunId: string): Promise<APIResponse> {
        return this.get(`${this.endpoint}/summary`, {
            query: { testRunId },
        })
    }

    /**
     * Archive result
     */
    async archiveResult(id: string): Promise<APIResponse> {
        return this.patch(`${this.endpoint}/${id}`, { archived: true })
    }

    /**
     * Get related results (similar failures)
     */
    async getRelatedResults(id: string): Promise<APIResponse> {
        return this.get(`${this.endpoint}/${id}/related`)
    }
}

export default ResultsAPI
