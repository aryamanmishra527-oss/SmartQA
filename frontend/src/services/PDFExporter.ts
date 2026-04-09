import { TestReport, ReportMetrics, ReportSummary } from '../types/testTypes'

/**
 * PDF content builder utility
 */
export class PDFExporter {
  /**
   * Generate PDF content from a test report
   * Creates a formatted HTML document that can be printed to PDF
   */
  static async generatePDF(report: TestReport): Promise<void> {
    try {
      const html = this.generateHTMLContent(report)
      const printWindow = window.open('', '', 'width=1024,height=768')

      if (!printWindow) {
        throw new Error('Failed to open print window. Please check popup blocker settings.')
      }

      printWindow.document.write(html)
      printWindow.document.close()

      // Wait for content to load before printing
      printWindow.onload = () => {
        printWindow.print()
        // Close window after print dialog closes (or timeout)
        setTimeout(() => {
          printWindow.close()
        }, 500)
      }
    } catch (error) {
      console.error('PDF export error:', error)
      throw new Error(`Failed to generate PDF: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }

  /**
   * Generate HTML content for PDF rendering
   */
  private static generateHTMLContent(report: TestReport): string {
    const summary = this.generateSummary(report)
    const metrics = report.metrics
    const browsersList = report.browsers.join(', ')
    const testDate = new Date(report.reportDate).toLocaleString()

    return `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${report.title} - Smart QA Report</title>
        <style>
          ${this.getStyles()}
        </style>
      </head>
      <body>
        <div class="pdf-container">
          <!-- Header Section -->
          <header class="pdf-header">
            <div class="header-content">
              <h1>Smart QA Test Report</h1>
              <h2>${report.title}</h2>
              <p class="description">${report.description}</p>
            </div>
            <div class="header-meta">
              <div class="meta-item">
                <span class="meta-label">Report ID:</span>
                <span class="meta-value">${report.reportId}</span>
              </div>
              <div class="meta-item">
                <span class="meta-label">Generated:</span>
                <span class="meta-value">${testDate}</span>
              </div>
            </div>
          </header>

          <!-- Overall Score Card -->
          <section class="pdf-section">
            <h3 class="section-title">📊 Overall Assessment</h3>
            <div class="overall-score">
              <div class="score-circle">
                <div class="score-value">${Math.round(metrics.overallScore)}</div>
                <div class="score-label">Overall Score</div>
              </div>
              <div class="score-description">
                <p>The overall score is calculated based on performance, security, compatibility, accessibility, and content quality metrics.</p>
                ${this.getScoreInterpretation(metrics.overallScore)}
              </div>
            </div>
          </section>

          <!-- Key Metrics Section -->
          <section class="pdf-section">
            <h3 class="section-title">📈 Performance Metrics</h3>
            <div class="metrics-grid">
              <div class="metric-item">
                <div class="metric-name">Performance</div>
                <div class="metric-score">${Math.round(metrics.performanceScore)}</div>
                <div class="metric-bar">
                  <div class="metric-fill" style="width: ${metrics.performanceScore}%"></div>
                </div>
              </div>
              <div class="metric-item">
                <div class="metric-name">Security</div>
                <div class="metric-score">${Math.round(metrics.securityScore)}</div>
                <div class="metric-bar">
                  <div class="metric-fill" style="width: ${metrics.securityScore}%"></div>
                </div>
              </div>
              <div class="metric-item">
                <div class="metric-name">Compatibility</div>
                <div class="metric-score">${Math.round(metrics.compatibilityScore)}</div>
                <div class="metric-bar">
                  <div class="metric-fill" style="width: ${metrics.compatibilityScore}%"></div>
                </div>
              </div>
              <div class="metric-item">
                <div class="metric-name">Accessibility</div>
                <div class="metric-score">${Math.round(metrics.accessibilityScore)}</div>
                <div class="metric-bar">
                  <div class="metric-fill" style="width: ${metrics.accessibilityScore}%"></div>
                </div>
              </div>
              <div class="metric-item">
                <div class="metric-name">Content Quality</div>
                <div class="metric-score">${Math.round(metrics.contentScore)}</div>
                <div class="metric-bar">
                  <div class="metric-fill" style="width: ${metrics.contentScore}%"></div>
                </div>
              </div>
            </div>
          </section>

          <!-- Test Results Summary -->
          <section class="pdf-section">
            <h3 class="section-title">✅ Test Summary</h3>
            <div class="summary-grid">
              <div class="summary-item">
                <span class="summary-label">Total Tests</span>
                <span class="summary-value">${summary.totalTests}</span>
              </div>
              <div class="summary-item passed">
                <span class="summary-label">Passed</span>
                <span class="summary-value">${summary.passedTests}</span>
              </div>
              <div class="summary-item failed">
                <span class="summary-label">Failed</span>
                <span class="summary-value">${summary.failedTests}</span>
              </div>
              <div class="summary-item">
                <span class="summary-label">Pass Rate</span>
                <span class="summary-value">${summary.passRate}%</span>
              </div>
              <div class="summary-item">
                <span class="summary-label">Duration</span>
                <span class="summary-value">${summary.duration}</span>
              </div>
            </div>
          </section>

          <!-- Test Details -->
          <section class="pdf-section">
            <h3 class="section-title">🧪 Test Details</h3>
            <table class="details-table">
              <tr class="table-header">
                <th>Category</th>
                <th>Details</th>
              </tr>
              <tr>
                <td class="label">Tested URL</td>
                <td class="value">${report.url}</td>
              </tr>
              <tr>
                <td class="label">Browsers</td>
                <td class="value">${browsersList}</td>
              </tr>
              <tr>
                <td class="label">Test ID</td>
                <td class="value">${report.testId}</td>
              </tr>
              <tr>
                <td class="label">Environment</td>
                <td class="value">${report.metadata?.environment || 'Production'}</td>
              </tr>
            </table>
          </section>

          <!-- Performance Details -->
          ${this.generatePerformanceSection(report)}

          <!-- Security Details -->
          ${this.generateSecuritySection(report)}

          <!-- Recommendations Section -->
          <section class="pdf-section">
            <h3 class="section-title">💡 Recommendations</h3>
            <div class="recommendations">
              ${this.generateRecommendations(metrics)}
            </div>
          </section>

          <!-- Footer -->
          <footer class="pdf-footer">
            <p>Generated by Smart QA Testing Framework</p>
            <p>Report ID: ${report.reportId}</p>
            <p>Date: ${testDate}</p>
          </footer>
        </div>
      </body>
      </html>
    `
  }

  /**
   * Generate performance section of the PDF
   */
  private static generatePerformanceSection(report: TestReport): string {
    const perf = report.testResult?.performance

    if (!perf) {
      return ''
    }

    return `
      <section class="pdf-section">
        <h3 class="section-title">⚡ Performance Details</h3>
        <table class="details-table">
          <tr class="table-header">
            <th>Metric</th>
            <th>Value</th>
          </tr>
          ${
            perf.loadTime
              ? `<tr><td>Load Time</td><td>${perf.loadTime}ms</td></tr>`
              : ''
          }
          ${
            perf.responseTime
              ? `<tr><td>Response Time</td><td>${perf.responseTime}ms</td></tr>`
              : ''
          }
          ${
            perf.firstContentfulPaint
              ? `<tr><td>First Contentful Paint</td><td>${perf.firstContentfulPaint}ms</td></tr>`
              : ''
          }
        </table>
      </section>
    `
  }

  /**
   * Generate security section of the PDF
   */
  private static generateSecuritySection(report: TestReport): string {
    const security = report.testResult?.security

    if (!security) {
      return ''
    }

    const headerCount = Object.keys(security.securityHeaders).length

    return `
      <section class="pdf-section">
        <h3 class="section-title">🔒 Security Analysis</h3>
        <div class="security-items">
          ${
            security.https
              ? '<div class="security-item pass">✓ HTTPS Enabled</div>'
              : '<div class="security-item fail">✗ HTTPS Not Enabled</div>'
          }
          ${
            headerCount > 0
              ? `<div class="security-item pass">✓ Security Headers: ${headerCount} detected</div>`
              : ''
          }
        </div>
      </section>
    `
  }

  /**
   * Generate recommendations based on metrics
   */
  private static generateRecommendations(metrics: ReportMetrics): string {
    const recommendations: string[] = []

    if (metrics.performanceScore < 70) {
      recommendations.push('⚠️ Improve page load time by optimizing images and reducing server response time')
    }

    if (metrics.securityScore < 80) {
      recommendations.push('⚠️ Review and enhance security headers and SSL/TLS configuration')
    }

    if (metrics.compatibilityScore < 85) {
      recommendations.push('⚠️ Test and fix cross-browser compatibility issues')
    }

    if (metrics.accessibilityScore < 80) {
      recommendations.push('⚠️ Improve website accessibility compliance (WCAG 2.1)')
    }

    if (metrics.contentScore < 75) {
      recommendations.push('⚠️ Review content quality and ensure all resources load correctly')
    }

    if (recommendations.length === 0) {
      recommendations.push('✅ Website meets all quality standards. Continue monitoring performance.')
    }

    return recommendations.map(rec => `<p class="recommendation-item">${rec}</p>`).join('')
  }

  /**
   * Get interpretation of overall score
   */
  private static getScoreInterpretation(score: number): string {
    if (score >= 90) {
      return `
        <div class="score-interpretation excellent">
          <strong>Excellent</strong> - Your website meets the highest quality standards across all metrics.
        </div>
      `
    } else if (score >= 80) {
      return `
        <div class="score-interpretation good">
          <strong>Good</strong> - Your website performs well overall with minor areas for improvement.
        </div>
      `
    } else if (score >= 70) {
      return `
        <div class="score-interpretation fair">
          <strong>Fair</strong> - Your website has some areas that need attention and optimization.
        </div>
      `
    } else {
      return `
        <div class="score-interpretation poor">
          <strong>Poor</strong> - Your website requires significant improvements across multiple areas.
        </div>
      `
    }
  }

  /**
   * Generate PDF-optimized CSS styles
   */
  private static getStyles(): string {
    return `
      * {
        margin: 0;
        padding: 0;
        box-sizing: border-box;
      }

      body {
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen',
          'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue',
          sans-serif;
        color: #1e293b;
        line-height: 1.6;
        background: white;
      }

      .pdf-container {
        max-width: 900px;
        margin: 0 auto;
        padding: 40px 20px;
      }

      /* ========== HEADER ========== */
      .pdf-header {
        background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%);
        color: white;
        padding: 40px;
        border-radius: 8px;
        margin-bottom: 40px;
        page-break-after: avoid;
      }

      .pdf-header h1 {
        font-size: 14px;
        font-weight: 600;
        opacity: 0.9;
        margin-bottom: 8px;
        text-transform: uppercase;
        letter-spacing: 1px;
      }

      .pdf-header h2 {
        font-size: 28px;
        font-weight: 700;
        margin-bottom: 12px;
      }

      .pdf-header p {
        font-size: 14px;
        opacity: 0.95;
        margin-bottom: 24px;
      }

      .header-meta {
        display: flex;
        gap: 30px;
        font-size: 13px;
      }

      .meta-item {
        display: flex;
        flex-direction: column;
        gap: 4px;
      }

      .meta-label {
        opacity: 0.8;
        font-weight: 600;
      }

      .meta-value {
        font-family: monospace;
        font-size: 12px;
      }

      /* ========== SECTIONS ========== */
      .pdf-section {
        margin-bottom: 30px;
        page-break-inside: avoid;
      }

      .section-title {
        font-size: 18px;
        font-weight: 700;
        color: #1e293b;
        margin-bottom: 20px;
        border-bottom: 2px solid #3b82f6;
        padding-bottom: 12px;
      }

      /* ========== OVERALL SCORE ========== */
      .overall-score {
        display: flex;
        gap: 30px;
        align-items: center;
      }

      .score-circle {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        width: 140px;
        height: 140px;
        border: 3px solid #3b82f6;
        border-radius: 50%;
        background: linear-gradient(135deg, rgba(59, 130, 246, 0.1), rgba(139, 92, 246, 0.1));
      }

      .score-value {
        font-size: 48px;
        font-weight: 700;
        color: #3b82f6;
      }

      .score-label {
        font-size: 12px;
        color: #64748b;
        font-weight: 600;
        text-transform: uppercase;
      }

      .score-description {
        flex: 1;
      }

      .score-description p {
        font-size: 14px;
        margin-bottom: 12px;
      }

      .score-interpretation {
        padding: 12px;
        border-radius: 6px;
        font-size: 13px;
        margin-top: 12px;
      }

      .score-interpretation.excellent {
        background: rgba(34, 197, 94, 0.1);
        border-left: 4px solid #22c55e;
        color: #166534;
      }

      .score-interpretation.good {
        background: rgba(59, 130, 246, 0.1);
        border-left: 4px solid #3b82f6;
        color: #1e40af;
      }

      .score-interpretation.fair {
        background: rgba(251, 146, 60, 0.1);
        border-left: 4px solid #fb923c;
        color: #92400e;
      }

      .score-interpretation.poor {
        background: rgba(239, 68, 68, 0.1);
        border-left: 4px solid #ef4444;
        color: #7f1d1d;
      }

      /* ========== METRICS GRID ========== */
      .metrics-grid {
        display: grid;
        grid-template-columns: repeat(5, 1fr);
        gap: 20px;
      }

      .metric-item {
        background: #f8fafc;
        padding: 16px;
        border-radius: 8px;
        border: 1px solid #e2e8f0;
      }

      .metric-name {
        font-size: 12px;
        color: #64748b;
        font-weight: 600;
        text-transform: uppercase;
        margin-bottom: 8px;
      }

      .metric-score {
        font-size: 24px;
        font-weight: 700;
        color: #3b82f6;
        margin-bottom: 8px;
      }

      .metric-bar {
        height: 4px;
        background: #e2e8f0;
        border-radius: 2px;
        overflow: hidden;
      }

      .metric-fill {
        height: 100%;
        background: linear-gradient(90deg, #3b82f6, #8b5cf6);
      }

      /* ========== SUMMARY GRID ========== */
      .summary-grid {
        display: grid;
        grid-template-columns: repeat(5, 1fr);
        gap: 12px;
      }

      .summary-item {
        background: white;
        border: 1px solid #e2e8f0;
        border-radius: 6px;
        padding: 16px;
        text-align: center;
      }

      .summary-item.passed {
        background: rgba(34, 197, 94, 0.05);
        border-color: #22c55e;
      }

      .summary-item.failed {
        background: rgba(239, 68, 68, 0.05);
        border-color: #ef4444;
      }

      .summary-label {
        display: block;
        font-size: 11px;
        color: #64748b;
        font-weight: 600;
        text-transform: uppercase;
        margin-bottom: 8px;
      }

      .summary-value {
        display: block;
        font-size: 22px;
        font-weight: 700;
        color: #1e293b;
      }

      /* ========== TABLES ========== */
      .details-table {
        width: 100%;
        border-collapse: collapse;
        font-size: 13px;
      }

      .details-table tr {
        border-bottom: 1px solid #e2e8f0;
      }

      .table-header {
        background: #f1f5f9;
      }

      .details-table th {
        padding: 12px;
        text-align: left;
        font-weight: 600;
        color: #1e293b;
      }

      .details-table td {
        padding: 12px;
      }

      .details-table .label {
        font-weight: 600;
        color: #64748b;
        width: 25%;
      }

      .details-table .value {
        color: #1e293b;
        word-break: break-all;
      }

      /* ========== SECURITY ========== */
      .security-items {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }

      .security-item {
        padding: 12px;
        border-radius: 6px;
        font-size: 13px;
        font-weight: 500;
      }

      .security-item.pass {
        background: rgba(34, 197, 94, 0.1);
        color: #166534;
      }

      .security-item.fail {
        background: rgba(239, 68, 68, 0.1);
        color: #7f1d1d;
      }

      /* ========== RECOMMENDATIONS ========== */
      .recommendations {
        display: flex;
        flex-direction: column;
        gap: 10px;
      }

      .recommendation-item {
        padding: 12px;
        background: #f8fafc;
        border-left: 3px solid #3b82f6;
        border-radius: 4px;
        font-size: 13px;
        margin: 0;
      }

      /* ========== FOOTER ========== */
      .pdf-footer {
        text-align: center;
        font-size: 12px;
        color: #94a3b8;
        border-top: 1px solid #e2e8f0;
        padding-top: 20px;
        margin-top: 40px;
      }

      .pdf-footer p {
        margin: 4px 0;
      }

      /* ========== PRINT ========== */
      @media print {
        body {
          background: white;
          margin: 0;
          padding: 0;
        }

        .pdf-container {
          padding: 0;
          max-width: none;
        }

        .pdf-section {
          page-break-inside: avoid;
        }

        @page {
          size: A4;
          margin: 20mm;
        }
      }
    `
  }

  /**
   * Generate summary from test report
   */
  private static generateSummary(report: TestReport): ReportSummary {
    const result = report.testResult
    const totalTests = result?.summary?.totalTests || 0
    const passedTests = result?.summary?.passedTests || 0
    const failedTests = totalTests - passedTests
    const passRate = totalTests > 0 ? Math.round((passedTests / totalTests) * 100) : 0
    const duration = result?.duration ? `${result.duration}ms` : 'N/A'

    return {
      totalTests,
      passedTests,
      failedTests,
      passRate,
      duration,
    }
  }
}
