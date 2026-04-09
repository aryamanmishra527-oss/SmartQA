import BaseAPI, { APIResponse } from './BaseAPI'

/**
 * SmartQA AnalyticsAPI
 *
 * API client for Analytics endpoints
 * Handles retrieval of metrics, trends, and analytics data
 */

export interface AnalyticsMetrics {
    totalTests: number
    passedTests: number
    failedTests: number
    skippedTests: number
    flakyTests: number
    passRate: number
    failureRate: number
    averageDuration: number
    executionTime: number
}

export interface TrendData {
    date: string
    value: number
}

export class AnalyticsAPI extends BaseAPI {
    private endpoint = '/api/analytics'

    /**
     * Get dashboard metrics
     */
    async getDashboardMetrics(): Promise<APIResponse> {
        return this.get(`${this.endpoint}/dashboard`)
    }

    /**
     * Get project metrics
     */
    async getProjectMetrics(projectId: string): Promise<APIResponse> {
        return this.get(`${this.endpoint}/projects/${projectId}`)
    }

    /**
     * Get test execution trend
     */
    async getExecutionTrend(
        timeRange: 'week' | 'month' | 'year' = 'month'
    ): Promise<APIResponse> {
        return this.get(`${this.endpoint}/trends/execution`, {
            query: { range: timeRange },
        })
    }

    /**
     * Get pass rate trend
     */
    async getPassRateTrend(timeRange: 'week' | 'month' | 'year' = 'month'): Promise<APIResponse> {
        return this.get(`${this.endpoint}/trends/pass-rate`, {
            query: { range: timeRange },
        })
    }

    /**
     * Get failure trend
     */
    async getFailureTrend(timeRange: 'week' | 'month' | 'year' = 'month'): Promise<APIResponse> {
        return this.get(`${this.endpoint}/trends/failures`, {
            query: { range: timeRange },
        })
    }

    /**
     * Get flakiness trend
     */
    async getFlakinessTrend(
        timeRange: 'week' | 'month' | 'year' = 'month'
    ): Promise<APIResponse> {
        return this.get(`${this.endpoint}/trends/flakiness`, {
            query: { range: timeRange },
        })
    }

    /**
     * Get test coverage
     */
    async getTestCoverage(projectId?: string): Promise<APIResponse> {
        return this.get(`${this.endpoint}/coverage`, {
            query: { projectId },
        })
    }

    /**
     * Get coverage by module
     */
    async getCoverageByModule(projectId: string): Promise<APIResponse> {
        return this.get(`${this.endpoint}/coverage/by-module`, {
            query: { projectId },
        })
    }

    /**
     * Get test distribution
     */
    async getTestDistribution(projectId?: string): Promise<APIResponse> {
        return this.get(`${this.endpoint}/distribution`, {
            query: { projectId },
        })
    }

    /**
     * Get test execution time distribution
     */
    async getExecutionTimeDistribution(projectId?: string): Promise<APIResponse> {
        return this.get(`${this.endpoint}/distribution/execution-time`, {
            query: { projectId },
        })
    }

    /**
     * Get failures by type
     */
    async getFailuresByType(projectId?: string): Promise<APIResponse> {
        return this.get(`${this.endpoint}/failures/by-type`, {
            query: { projectId },
        })
    }

    /**
     * Get failures by module
     */
    async getFailuresByModule(projectId?: string): Promise<APIResponse> {
        return this.get(`${this.endpoint}/failures/by-module`, {
            query: { projectId },
        })
    }

    /**
     * Get most flaky tests
     */
    async getMostFlakyTests(limit: number = 10): Promise<APIResponse> {
        return this.get(`${this.endpoint}/flaky-tests`, {
            query: { limit },
        })
    }

    /**
     * Get slowest tests (performance metrics)
     */
    async getSlowestTests(limit: number = 10): Promise<APIResponse> {
        return this.get(`${this.endpoint}/slowest-tests`, {
            query: { limit },
        })
    }

    /**
     * Get test health score
     */
    async getTestHealthScore(projectId?: string): Promise<APIResponse> {
        return this.get(`${this.endpoint}/health-score`, {
            query: { projectId },
        })
    }

    /**
     * Get team performance
     */
    async getTeamPerformance(): Promise<APIResponse> {
        return this.get(`${this.endpoint}/team-performance`)
    }

    /**
     * Get team member metrics
     */
    async getTeamMemberMetrics(memberId: string): Promise<APIResponse> {
        return this.get(`${this.endpoint}/team-members/${memberId}`)
    }

    /**
     * Get test automation ROI
     */
    async getAutomationROI(): Promise<APIResponse> {
        return this.get(`${this.endpoint}/automation-roi`)
    }

    /**
     * Get recurring issues
     */
    async getRecurringIssues(limit: number = 10): Promise<APIResponse> {
        return this.get(`${this.endpoint}/recurring-issues`, {
            query: { limit },
        })
    }

    /**
     * Get test stability index
     */
    async getStabilityIndex(projectId?: string): Promise<APIResponse> {
        return this.get(`${this.endpoint}/stability-index`, {
            query: { projectId },
        })
    }

    /**
     * Get regression analysis
     */
    async getRegressionAnalysis(testRunId: string): Promise<APIResponse> {
        return this.get(`${this.endpoint}/regression`, {
            query: { testRunId },
        })
    }

    /**
     * Get test environment metrics
     */
    async getEnvironmentMetrics(environment: string): Promise<APIResponse> {
        return this.get(`${this.endpoint}/environments/${environment}`)
    }

    /**
     * Get browser compatibility metrics
     */
    async getBrowserMetrics(): Promise<APIResponse> {
        return this.get(`${this.endpoint}/browsers`)
    }

    /**
     * Get OS compatibility metrics
     */
    async getOSMetrics(): Promise<APIResponse> {
        return this.get(`${this.endpoint}/operating-systems`)
    }

    /**
     * Get device compatibility metrics
     */
    async getDeviceMetrics(): Promise<APIResponse> {
        return this.get(`${this.endpoint}/devices`)
    }

    /**
     * Get automation efficiency
     */
    async getAutomationEfficiency(): Promise<APIResponse> {
        return this.get(`${this.endpoint}/automation-efficiency`)
    }

    /**
     * Get test cycle metrics
     */
    async getTestCycleMetrics(cycleId: string): Promise<APIResponse> {
        return this.get(`${this.endpoint}/cycles/${cycleId}`)
    }

    /**
     * Get historical comparison
     */
    async getHistoricalComparison(
        timeRange: 'week' | 'month' | 'year' = 'month'
    ): Promise<APIResponse> {
        return this.get(`${this.endpoint}/historical-comparison`, {
            query: { range: timeRange },
        })
    }

    /**
     * Get custom analytics (custom queries)
     */
    async getCustomAnalytics(query: Record<string, unknown>): Promise<APIResponse> {
    return this.post(`${this.endpoint}/custom`, query)
    }

    /**
     * Export analytics
     */
    async exportAnalytics(
        format: 'pdf' | 'json' | 'csv' = 'pdf',
    options?: Record<string, unknown>
    ): Promise<APIResponse> {
        return this.get(`${this.endpoint}/export`, {
            query: {
                format,
                ...options,
            },
        })
    }

    /**
     * Generate analytics report
     */
    async generateReport(
        reportType: 'executive' | 'technical' | 'trend' | 'comparison'
    ): Promise<APIResponse> {
        return this.post(`${this.endpoint}/reports`, { reportType })
    }

    /**
     * Get analytics alerts/notifications
     */
    async getAlerts(): Promise<APIResponse> {
        return this.get(`${this.endpoint}/alerts`)
    }

    /**
     * Get test metrics for specific date range
     */
    async getMetricsForDateRange(
        startDate: string,
        endDate: string
    ): Promise<APIResponse> {
        return this.get(`${this.endpoint}/date-range`, {
            query: { startDate, endDate },
        })
    }
}

export default AnalyticsAPI
