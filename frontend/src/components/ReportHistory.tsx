import React, { useState, useEffect } from 'react'
import { TestReport } from '../types/testTypes'
import { ReportAPI } from '../services/reportApi'
import './ReportHistory.css'

interface ReportHistoryProps {
  userId: string
  onSelectReport: (report: TestReport) => void
}

export const ReportHistory: React.FC<ReportHistoryProps> = ({ userId, onSelectReport }) => {
  const [reports, setReports] = useState<TestReport[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [sortBy, setSortBy] = useState<'createdAt' | 'overallScore'>('createdAt')
  const [limit, setLimit] = useState(20)
  const [offset, setOffset] = useState(0)
  const [total, setTotal] = useState(0)
  const [searchQuery, setSearchQuery] = useState('')

  // Fetch reports
  const fetchReports = async (newOffset = 0) => {
    try {
      setIsLoading(true)
      setError(null)

      const { reports, total: totalReports } = await ReportAPI.getUserReports(userId, limit, newOffset, sortBy)

      setReports(reports)
      setTotal(totalReports)
      setOffset(newOffset)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error'
      setError(errorMessage)
    } finally {
      setIsLoading(false)
    }
  }

  // Initial fetch
  useEffect(() => {
    if (userId) {
      fetchReports(0)
    }
  }, [userId, sortBy, limit])

  // Handle delete
  const handleDelete = async (reportId: string) => {
    if (!window.confirm('Are you sure you want to delete this report?')) {
      return
    }

    try {
      await ReportAPI.deleteReport(reportId, userId)
      setReports(reports.filter((r) => r.reportId !== reportId))
      setTotal(total - 1)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error'
      setError(`Failed to delete report: ${errorMessage}`)
    }
  }

  // Handle share
  const handleShare = async (reportId: string) => {
    try {
      const { shareUrl } = await ReportAPI.generateShareToken(reportId, userId)
      const shareLink = `${window.location.origin}${shareUrl}`
      await navigator.clipboard.writeText(shareLink)
      alert(`Share link copied to clipboard!\n${shareLink}`)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error'
      setError(`Failed to generate share link: ${errorMessage}`)
    }
  }

  // Filter reports
  const filteredReports = reports.filter((report) => {
    const query = searchQuery.toLowerCase()
    return (
      report.title.toLowerCase().includes(query) ||
      report.url.toLowerCase().includes(query) ||
      report.description.toLowerCase().includes(query)
    )
  })

  // Format date
  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  // Get score color
  const getScoreColor = (score: number) => {
    if (score >= 80) return '#4caf50'
    if (score >= 60) return '#ff9800'
    return '#f44336'
  }

  return (
    <div className="report-history">
      <div className="report-history-header">
        <h2>Report History</h2>
        <button className="refresh-btn" onClick={() => fetchReports(0)} disabled={isLoading}>
          {isLoading ? 'Loading...' : 'Refresh'}
        </button>
      </div>

      {error && <div className="report-history-error">{error}</div>}

      <div className="report-history-controls">
        <input
          type="text"
          placeholder="Search reports by title, URL, or description..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="search-input"
        />

        <select value={sortBy} onChange={(e) => setSortBy(e.target.value as 'createdAt' | 'overallScore')} className="sort-select">
          <option value="createdAt">Newest First</option>
          <option value="overallScore">Highest Score First</option>
        </select>

        <select value={limit} onChange={(e) => setLimit(parseInt(e.target.value))} className="limit-select">
          <option value={10}>10 per page</option>
          <option value={20}>20 per page</option>
          <option value={50}>50 per page</option>
        </select>
      </div>

      {isLoading && <div className="report-history-loading">Loading reports...</div>}

      {!isLoading && filteredReports.length === 0 ? (
        <div className="report-history-empty">
          <p>{searchQuery ? 'No reports match your search.' : 'No reports found.'}</p>
          {searchQuery && (
            <button className="clear-search" onClick={() => setSearchQuery('')}>
              Clear Search
            </button>
          )}
        </div>
      ) : (
        <div className="report-history-list">
          {filteredReports.map((report) => (
            <div key={report.reportId} className="report-card">
              <div className="report-card-header">
                <div className="report-card-title-section">
                  <h3 className="report-card-title" title={report.title}>
                    {report.title}
                  </h3>
                  <p className="report-card-url" title={report.url}>
                    {report.url}
                  </p>
                </div>
                <div className="report-card-score" style={{ borderColor: getScoreColor(report.metrics.overallScore) }}>
                  <span className="score-value">{Math.round(report.metrics.overallScore)}</span>
                  <span className="score-label">Score</span>
                </div>
              </div>

              <div className="report-card-metrics">
                <div className="metric-item">
                  <span className="metric-label">Performance</span>
                  <span className="metric-value">{Math.round(report.metrics.performanceScore)}</span>
                </div>
                <div className="metric-item">
                  <span className="metric-label">Security</span>
                  <span className="metric-value">{Math.round(report.metrics.securityScore)}</span>
                </div>
                <div className="metric-item">
                  <span className="metric-label">Compatibility</span>
                  <span className="metric-value">{Math.round(report.metrics.compatibilityScore)}</span>
                </div>
                <div className="metric-item">
                  <span className="metric-label">Accessibility</span>
                  <span className="metric-value">{Math.round(report.metrics.accessibilityScore)}</span>
                </div>
              </div>

              <div className="report-card-footer">
                <span className="report-date">{formatDate(report.reportDate)}</span>
                <div className="report-card-actions">
                  <button
                    className="action-btn view-btn"
                    onClick={() => onSelectReport(report)}
                    title="View Report"
                  >
                    View
                  </button>
                  <button className="action-btn share-btn" onClick={() => handleShare(report.reportId)} title="Share Report">
                    Share
                  </button>
                  <button className="action-btn delete-btn" onClick={() => handleDelete(report.reportId)} title="Delete Report">
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {!isLoading && filteredReports.length > 0 && (
        <div className="report-history-pagination">
          <button
            className="pagination-btn"
            onClick={() => fetchReports(Math.max(0, offset - limit))}
            disabled={offset === 0}
          >
            Previous
          </button>
          <span className="pagination-info">
            Showing {offset + 1} - {Math.min(offset + limit, total)} of {total}
          </span>
          <button
            className="pagination-btn"
            onClick={() => fetchReports(offset + limit)}
            disabled={offset + limit >= total}
          >
            Next
          </button>
        </div>
      )}
    </div>
  )
}
