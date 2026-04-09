import type { TestResult, TestReport, ReportMetrics, ReportSummary } from '../types/testTypes'

// Export for use in other services
export type { TestReport, ReportMetrics, ReportSummary }

/**
 * Report Generator Service
 * Handles generation, formatting, and export of test reports
 */
export class ReportGenerator {
  /**
   * Generate comprehensive report from test results
   */
  static generateReport(
    testId: string,
    url: string,
    testResult: TestResult,
    browsers: string[]
  ): TestReport {
    const reportDate = new Date().toISOString()
    const metrics = this.calculateMetrics(testResult)

    return {
      reportId: `report-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      testId,
      url,
      reportDate,
      browsers,
      testResult,
      metrics,
      title: this.generateTitle(url),
      description: this.generateDescription(metrics),
    }
  }

  /**
   * Calculate metrics from test results
   */
  static calculateMetrics(testResult: TestResult): ReportMetrics {
    const { summary, performance, security, content } = testResult

    // Performance score (0-100)
    const performanceScore = Math.min(
      100,
      Math.max(
        0,
        100 - (performance.loadTime / 5000) * 50 - (performance.responseTime === 200 ? 0 : 50)
      )
    )

    // Security score (0-100)
    const securityHeaders = Object.values(security.securityHeaders).filter(Boolean).length
    const securityScore = security.https ? 100 - (securityHeaders / 6) * 20 : 50

    // Compatibility score (0-100)
    const compatibilityScore = Math.min(100, (summary.passedTests / summary.totalTests) * 100)

    // Content score (0-100)
    const contentScore =
      (Number(content.cssLoaded) + Number(content.javascriptExecuted)) * 50 +
      Math.min(50, (content.imagesLoaded / 10) * 50)

    // Accessibility score (simplified)
    const accessibilityScore = summary.overallScore * 0.8

    // Overall score (weighted average)
    const overallScore = Math.round(
      performanceScore * 0.2 +
        securityScore * 0.2 +
        compatibilityScore * 0.2 +
        contentScore * 0.2 +
        accessibilityScore * 0.2
    )

    return {
      overallScore,
      performanceScore: Math.round(performanceScore),
      securityScore: Math.round(securityScore),
      compatibilityScore: Math.round(compatibilityScore),
      accessibilityScore: Math.round(accessibilityScore),
      contentScore: Math.round(contentScore),
    }
  }

  /**
   * Generate summary statistics
   */
  static generateSummary(report: TestReport): ReportSummary {
    const { testResult } = report

    return {
      totalTests: testResult.summary.totalTests,
      passedTests: testResult.summary.passedTests,
      failedTests: testResult.summary.totalTests - testResult.summary.passedTests,
      passRate: Math.round((testResult.summary.passedTests / testResult.summary.totalTests) * 100),
      duration: testResult.duration || 0,
    }
  }

  /**
   * Generate shareable report link
   */
  static generateShareLink(reportId: string): string {
    return `${window.location.origin}/report/${reportId}`
  }

  /**
   * Format report as JSON
   */
  static exportJSON(report: TestReport): string {
    return JSON.stringify(
      {
        reportId: report.reportId,
        testId: report.testId,
        url: report.url,
        reportDate: report.reportDate,
        metrics: report.metrics,
        summary: this.generateSummary(report),
        browsers: report.browsers,
        title: report.title,
        description: report.description,
      },
      null,
      2
    )
  }

  /**
   * Format report as CSV
   */
  static exportCSV(report: TestReport): string {
    const summary = this.generateSummary(report)
    const lines: string[] = [
      'Test Report Export',
      `Report ID,${report.reportId}`,
      `Test ID,${report.testId}`,
      `URL,${report.url}`,
      `Report Date,${report.reportDate}`,
      `Duration (ms),${summary.duration}`,
      '',
      'Metrics',
      `Overall Score,${report.metrics.overallScore}`,
      `Performance Score,${report.metrics.performanceScore}`,
      `Security Score,${report.metrics.securityScore}`,
      `Compatibility Score,${report.metrics.compatibilityScore}`,
      `Accessibility Score,${report.metrics.accessibilityScore}`,
      `Content Score,${report.metrics.contentScore}`,
      '',
      'Summary',
      `Total Tests,${summary.totalTests}`,
      `Passed Tests,${summary.passedTests}`,
      `Failed Tests,${summary.failedTests}`,
      `Pass Rate,${summary.passRate}%`,
      '',
      'Browsers Tested',
      report.browsers.join(', '),
    ]

    return lines.join('\n')
  }

  /**
   * Validate report data
   */
  static validateReport(report: TestReport): { valid: boolean; errors: string[] } {
    const errors: string[] = []

    if (!report.reportId) errors.push('Missing report ID')
    if (!report.testId) errors.push('Missing test ID')
    if (!report.url) errors.push('Missing URL')
    if (!report.testResult) errors.push('Missing test results')
    if (!report.metrics) errors.push('Missing metrics')

    if (report.metrics.overallScore < 0 || report.metrics.overallScore > 100) {
      errors.push('Invalid overall score')
    }

    return {
      valid: errors.length === 0,
      errors,
    }
  }

  /**
   * Generate report title
   */
  static generateTitle(url: string): string {
    try {
      return `${new URL(url).hostname} - Test Report`
    } catch {
      return 'Test Report'
    }
  }

  /**
   * Generate report description
   */
  static generateDescription(metrics: ReportMetrics): string {
    return `Website test report with overall score of ${metrics.overallScore}/100. Performance: ${metrics.performanceScore}/100, Security: ${metrics.securityScore}/100, Compatibility: ${metrics.compatibilityScore}/100.`
  }
}
