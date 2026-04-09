import React, { useState } from 'react'
import { ReportGenerator, type TestReport } from '../services/ReportGenerator'
import '../styles/ReportViewer.css'

interface ReportViewerProps {
  report: TestReport | null
  isLoading: boolean
  onExport?: (format: 'pdf' | 'json' | 'csv') => void
}

export const ReportViewer: React.FC<ReportViewerProps> = ({ report, isLoading, onExport }) => {
  const [shareLink, setShareLink] = useState<string | null>(null)

  if (!report && !isLoading) {
    return null
  }

  if (isLoading) {
    return (
      <div className="report-loading">
        <div className="loading-spinner">
          <div className="spinner-icon">⏳</div>
          <p>Generating comprehensive report...</p>
        </div>
      </div>
    )
  }

  if (!report) {
    return null
  }

  const summary = ReportGenerator.generateSummary(report)
  const title = report.title
  const description = report.description

  const handleExport = (format: 'pdf' | 'json' | 'csv') => {
    onExport?.(format)

    let content = ''
    let filename = ''

    if (format === 'json') {
      content = ReportGenerator.exportJSON(report)
      filename = `report-${report.reportId}.json`
    } else if (format === 'csv') {
      content = ReportGenerator.exportCSV(report)
      filename = `report-${report.reportId}.csv`
    }

    if (content && format !== 'pdf') {
      const blob = new Blob([content], { type: 'text/plain' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = filename
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    }
  }

  const handleShare = () => {
    const link = ReportGenerator.generateShareLink(report.reportId)
    setShareLink(link)
    navigator.clipboard.writeText(link).catch(err => console.error('Failed to copy:', err))
  }

  return (
    <div className="report-viewer">
      {/* Report Header */}
      <div className="report-header">
        <div className="report-title-section">
          <h2 className="report-title">{title}</h2>
          <p className="report-description">{description}</p>
        </div>
        <div className="report-actions">
          <button onClick={handleShare} className="action-button share-button" title="Share Report">
            <span>📤</span> Share
          </button>
          <div className="export-dropdown">
            <button className="action-button export-button" title="Export Report">
              <span>💾</span> Export
            </button>
            <div className="export-menu">
              <button onClick={() => handleExport('pdf')} className="export-option">
                📄 Download PDF
              </button>
              <button onClick={() => handleExport('json')} className="export-option">
                📋 Export JSON
              </button>
              <button onClick={() => handleExport('csv')} className="export-option">
                📊 Export CSV
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Share Link Display */}
      {shareLink && (
        <div className="share-link-display">
          <p className="share-text">📋 Report link copied to clipboard!</p>
          <code className="share-code">{shareLink}</code>
        </div>
      )}

      {/* Metrics Overview */}
      <div className="report-metrics-overview">
        <div className="metric-box score-box">
          <div className="metric-label">Overall Score</div>
          <div className={`metric-value score-${Math.floor(report.metrics.overallScore / 25)}`}>
            {report.metrics.overallScore}
          </div>
          <div className="metric-unit">/100</div>
        </div>

        <div className="metric-box">
          <div className="metric-label">Performance</div>
          <div className="metric-value">{report.metrics.performanceScore}</div>
          <div className="metric-bar">
            <div
              className="metric-fill"
              style={{ width: `${report.metrics.performanceScore}%` }}
            ></div>
          </div>
        </div>

        <div className="metric-box">
          <div className="metric-label">Security</div>
          <div className="metric-value">{report.metrics.securityScore}</div>
          <div className="metric-bar">
            <div
              className="metric-fill secure"
              style={{ width: `${report.metrics.securityScore}%` }}
            ></div>
          </div>
        </div>

        <div className="metric-box">
          <div className="metric-label">Compatibility</div>
          <div className="metric-value">{report.metrics.compatibilityScore}</div>
          <div className="metric-bar">
            <div
              className="metric-fill"
              style={{ width: `${report.metrics.compatibilityScore}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* Summary Statistics */}
      <div className="report-summary">
        <h3 className="summary-title">Test Summary</h3>
        <div className="summary-grid">
          <div className="summary-item">
            <span className="summary-icon">🎯</span>
            <span className="summary-label">Total Tests</span>
            <span className="summary-value">{summary.totalTests}</span>
          </div>
          <div className="summary-item">
            <span className="summary-icon">✅</span>
            <span className="summary-label">Passed</span>
            <span className="summary-value">{summary.passedTests}</span>
          </div>
          <div className="summary-item">
            <span className="summary-icon">❌</span>
            <span className="summary-label">Failed</span>
            <span className="summary-value">{summary.failedTests}</span>
          </div>
          <div className="summary-item">
            <span className="summary-icon">⏱️</span>
            <span className="summary-label">Duration</span>
            <span className="summary-value">{typeof summary.duration === 'number' ? Math.round(summary.duration / 1000) : summary.duration}s</span>
          </div>
          <div className="summary-item">
            <span className="summary-icon">📅</span>
            <span className="summary-label">Date</span>
            <span className="summary-value">{new Date(report.reportDate).toLocaleDateString()}</span>
          </div>
          <div className="summary-item">
            <span className="summary-icon">🌐</span>
            <span className="summary-label">Browsers</span>
            <span className="summary-value">{report.browsers.length}</span>
          </div>
        </div>
      </div>

      {/* Metadata Section */}
      <div className="report-metadata">
        <h3 className="metadata-title">Test Information</h3>
        <div className="metadata-grid">
          <div className="metadata-item">
            <span className="metadata-label">Website</span>
            <span className="metadata-value">{report.url}</span>
          </div>
          <div className="metadata-item">
            <span className="metadata-label">Test ID</span>
            <span className="metadata-value">{report.testId}</span>
          </div>
          <div className="metadata-item">
            <span className="metadata-label">Report ID</span>
            <span className="metadata-value">{report.reportId}</span>
          </div>
          <div className="metadata-item">
            <span className="metadata-label">Report Date</span>
            <span className="metadata-value">{new Date(report.reportDate).toLocaleString()}</span>
          </div>
          <div className="metadata-item">
            <span className="metadata-label">Browsers Tested</span>
            <span className="metadata-value">{report.browsers.join(', ')}</span>
          </div>
          <div className="metadata-item">
            <span className="metadata-label">Environment</span>
            <span className="metadata-value">{report.metadata?.environment || 'Production'}</span>
          </div>
        </div>
      </div>

      {/* Export Formats */}
      <div className="report-footer">
        <p className="footer-text">
          📊 Report generated on {new Date(report.reportDate).toLocaleString()}
        </p>
      </div>
    </div>
  )
}
