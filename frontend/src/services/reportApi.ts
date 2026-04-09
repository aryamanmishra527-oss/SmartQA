import { TestReport } from '../types/testTypes'

/**
 * Report API Client
 * Handles communication with backend report endpoints
 */
export class ReportAPI {
  private static baseURL = 'http://localhost:5000/api'

  /**
   * Generate and save a new report
   */
  static async generateReport(
    testId: string,
    userId: string,
    url: string,
    title: string,
    description: string,
    metrics: Record<string, number>,
    testResult: Record<string, unknown>,
    browsers: string[],
    isPublic = false
  ): Promise<{ reportId: string; createdAt: string }> {
    try {
      const response = await fetch(`${this.baseURL}/reports/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          testId,
          userId,
          url,
          title,
          description,
          metrics,
          testResult,
          browsers,
          isPublic,
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to generate report')
      }

      const data = await response.json()
      return data.data
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error'
      throw new Error(`Report generation failed: ${errorMessage}`)
    }
  }

  /**
   * Get a specific report by ID
   */
  static async getReport(reportId: string): Promise<TestReport> {
    try {
      const response = await fetch(`${this.baseURL}/reports/${reportId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      })

      if (!response.ok) {
        if (response.status === 404) {
          throw new Error('Report not found')
        }
        const error = await response.json()
        throw new Error(error.error || 'Failed to fetch report')
      }

      const data = await response.json()
      return data.data
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error'
      throw new Error(`Failed to fetch report: ${errorMessage}`)
    }
  }

  /**
   * Get all reports for a user
   */
  static async getUserReports(
    userId: string,
    limit = 20,
    offset = 0,
    sort: 'createdAt' | 'overallScore' = 'createdAt'
  ): Promise<{ reports: TestReport[]; total: number; hasMore: boolean }> {
    try {
      const params = new URLSearchParams({
        userId,
        limit: limit.toString(),
        offset: offset.toString(),
        sort,
      })

      const response = await fetch(`${this.baseURL}/reports?${params}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to fetch reports')
      }

      const data = await response.json()
      return data.data
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error'
      throw new Error(`Failed to fetch reports: ${errorMessage}`)
    }
  }

  /**
   * Get reports by test ID
   */
  static async getReportsByTestId(testId: string): Promise<TestReport[]> {
    try {
      const response = await fetch(`${this.baseURL}/reports/test/${testId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to fetch reports')
      }

      const data = await response.json()
      return data.data.reports
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error'
      throw new Error(`Failed to fetch reports: ${errorMessage}`)
    }
  }

  /**
   * Get public report by share token
   */
  static async getSharedReport(shareToken: string): Promise<Record<string, unknown>> {
    try {
      const response = await fetch(`${this.baseURL}/reports/share/${shareToken}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      })

      if (!response.ok) {
        if (response.status === 404) {
          throw new Error('Shared report not found')
        }
        const error = await response.json()
        throw new Error(error.error || 'Failed to fetch shared report')
      }

      const data = await response.json()
      return data.data
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error'
      throw new Error(`Failed to fetch shared report: ${errorMessage}`)
    }
  }

  /**
   * Update report metadata
   */
  static async updateReport(
    reportId: string,
    userId: string,
    updates: { title?: string; description?: string; tags?: string[]; isPublic?: boolean }
  ): Promise<TestReport> {
    try {
      const response = await fetch(`${this.baseURL}/reports/${reportId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ userId, ...updates }),
      })

      if (!response.ok) {
        if (response.status === 403) {
          throw new Error('Unauthorized to update report')
        }
        const error = await response.json()
        throw new Error(error.error || 'Failed to update report')
      }

      const data = await response.json()
      return data.data
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error'
      throw new Error(`Failed to update report: ${errorMessage}`)
    }
  }

  /**
   * Delete a report
   */
  static async deleteReport(reportId: string, userId: string): Promise<void> {
    try {
      const response = await fetch(`${this.baseURL}/reports/${reportId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ userId }),
      })

      if (!response.ok) {
        if (response.status === 403) {
          throw new Error('Unauthorized to delete report')
        }
        const error = await response.json()
        throw new Error(error.error || 'Failed to delete report')
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error'
      throw new Error(`Failed to delete report: ${errorMessage}`)
    }
  }

  /**
   * Generate share token for report
   */
  static async generateShareToken(
    reportId: string,
    userId: string
  ): Promise<{ shareToken: string; shareUrl: string }> {
    try {
      const response = await fetch(`${this.baseURL}/reports/${reportId}/share`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ userId }),
      })

      if (!response.ok) {
        if (response.status === 403) {
          throw new Error('Unauthorized to share report')
        }
        const error = await response.json()
        throw new Error(error.error || 'Failed to generate share token')
      }

      const data = await response.json()
      return data.data
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error'
      throw new Error(`Failed to generate share token: ${errorMessage}`)
    }
  }

  /**
   * Make report public
   */
  static async makeReportPublic(reportId: string, userId: string): Promise<TestReport> {
    try {
      const response = await fetch(`${this.baseURL}/reports/${reportId}/public`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ userId }),
      })

      if (!response.ok) {
        if (response.status === 403) {
          throw new Error('Unauthorized to make report public')
        }
        const error = await response.json()
        throw new Error(error.error || 'Failed to make report public')
      }

      const data = await response.json()
      return data.data
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error'
      throw new Error(`Failed to make report public: ${errorMessage}`)
    }
  }

  /**
   * Make report private
   */
  static async makeReportPrivate(reportId: string, userId: string): Promise<TestReport> {
    try {
      const response = await fetch(`${this.baseURL}/reports/${reportId}/private`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ userId }),
      })

      if (!response.ok) {
        if (response.status === 403) {
          throw new Error('Unauthorized to make report private')
        }
        const error = await response.json()
        throw new Error(error.error || 'Failed to make report private')
      }

      const data = await response.json()
      return data.data
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error'
      throw new Error(`Failed to make report private: ${errorMessage}`)
    }
  }

  /**
   * Get user statistics
   */
  static async getUserStatistics(userId: string): Promise<Record<string, unknown>> {
    try {
      const response = await fetch(`${this.baseURL}/reports/user/${userId}/stats`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to fetch statistics')
      }

      const data = await response.json()
      return data.data
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error'
      throw new Error(`Failed to fetch statistics: ${errorMessage}`)
    }
  }
}
