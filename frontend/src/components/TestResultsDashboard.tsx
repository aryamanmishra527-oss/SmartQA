import React, { useEffect, useState } from 'react'
import type { TestResult } from '../types/testTypes'

interface TestResultsDashboardProps {
  testId: string
  url: string
  isVisible: boolean
}

export const TestResultsDashboard: React.FC<TestResultsDashboardProps> = ({ testId, url, isVisible }) => {
  const [results, setResults] = useState<TestResult | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!isVisible || !testId) return

    // Poll for results
    const checkResults = async (): Promise<void> => {
      try {
        const response = await fetch(`http://localhost:5000/api/test-url/${testId}`)

        if (!response.ok) {
          return
        }

        const data = await response.json()

        if (data.success && data.data) {
          const testResult = data.data as TestResult

          setResults(testResult)

          // Stop polling if test is complete
          if (testResult.status === 'completed' || testResult.status === 'failed') {
            setIsLoading(false)
          }
        }
      } catch {
        // Silently continue polling
      }
    }

    // Initial check
    checkResults()

    // Poll for updates
    const pollInterval = setInterval(checkResults, 1000)

    return () => {
      clearInterval(pollInterval)
    }
  }, [isVisible, testId])

  if (!isVisible || !results) return null

  const { summary, performance, security, compatibility, content, pageStructure, errors } = results

  return (
    <div className="results-container">
      {/* Summary Card */}
      <div className="results-card">
        <div className="results-header">
          <h3 className="results-title">📊 Test Results</h3>
          <div className={`status-badge ${summary.status}`}>
            <span className="status-indicator"></span>
            {summary.status.charAt(0).toUpperCase() + summary.status.slice(1)}
          </div>
        </div>

        {/* Summary Metrics Grid */}
        <div className="summary-grid">
          {/* Overall Score */}
          <div className="metric-card score">
            <div className="metric-icon">🎯</div>
            <div className="metric-content">
              <p className="metric-label">Overall Score</p>
              <p className={`metric-value ${summary.overallScore >= 80 ? 'score-good' : summary.overallScore >= 50 ? 'score-warning' : 'score-poor'}`}>
                {summary.overallScore}/100
              </p>
            </div>
          </div>

          {/* Passed Tests */}
          <div className="metric-card">
            <div className="metric-icon">✅</div>
            <div className="metric-content">
              <p className="metric-label">Passed Tests</p>
              <p className="metric-value">
                <span className="passed-count">{summary.passedTests}</span>
                <span className="total-count">/{summary.totalTests}</span>
              </p>
            </div>
          </div>

          {/* Load Time */}
          <div className="metric-card">
            <div className="metric-icon">⚡</div>
            <div className="metric-content">
              <p className="metric-label">Load Time</p>
              <p className="metric-value">{performance.loadTime}ms</p>
            </div>
          </div>

          {/* Response Status */}
          <div className="metric-card">
            <div className="metric-icon">🔗</div>
            <div className="metric-content">
              <p className="metric-label">Response</p>
              <p className={`metric-value ${performance.responseTime === 200 ? 'status-ok' : 'status-error'}`}>
                {performance.responseTime === 200 ? 'OK' : 'Error'}
              </p>
            </div>
          </div>
        </div>

        {/* Website URL */}
        <div className="url-box">
          <p className="url-label">📍 Tested Website</p>
          <p className="url-value">{url}</p>
        </div>
      </div>

      {/* Performance Metrics */}
      <div className="results-card">
        <h4 className="card-title">⚡ Performance Metrics</h4>
        <div className="metrics-row">
          <div className="metric-item">
            <span className="metric-name">Page Load Time</span>
            <span className="metric-data">{performance.loadTime}ms</span>
          </div>
          <div className="metric-item">
            <span className="metric-name">Response Time</span>
            <span className="metric-data">{performance.responseTime}</span>
          </div>
          <div className="metric-item">
            <span className="metric-name">Status</span>
            <span className={`metric-data ${performance.responseTime === 200 ? 'status-ok' : 'status-error'}`}>
              {performance.responseTime === 200 ? '✓ OK' : '✗ Error'}
            </span>
          </div>
        </div>
      </div>

      {/* Security Analysis */}
      <div className="results-card">
        <h4 className="card-title">🔒 Security Analysis</h4>
        <div className="security-grid">
          <div className="security-item">
            <div className={`security-status ${security.https ? 'secure' : 'insecure'}`}></div>
            <div className="security-content">
              <p className="security-label">HTTPS Status</p>
              <p className="security-value">{security.httpsStatus}</p>
            </div>
          </div>
          <div className="security-item">
            <div className="security-content">
              <p className="security-label">Security Headers</p>
              <p className="security-value">
                {Object.values(security.securityHeaders).filter(Boolean).length}/{Object.keys(security.securityHeaders).length} Present
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Browser Compatibility */}
      <div className="results-card">
        <h4 className="card-title">🌐 Browser Compatibility</h4>
        <div className="browser-results">
          {Object.entries(compatibility).map(([browser, data]) => {
            const browserData = data as { passed: boolean; errors: string[] }
            const browserName = browser === 'webkit' ? 'Safari' : browser.charAt(0).toUpperCase() + browser.slice(1)
            const browserEmoji = browser === 'chromium' ? '🌐' : browser === 'firefox' ? '🦊' : '🍎'
            
            return (
              <div key={browser} className={`browser-card ${browserData.passed ? 'compatible' : 'incompatible'}`}>
                <div className="browser-header">
                  <span className="browser-emoji">{browserEmoji}</span>
                  <span className="browser-name">{browserName}</span>
                  <div className={`compatibility-badge ${browserData.passed ? 'pass' : 'fail'}`}>
                    {browserData.passed ? '✓' : '✗'}
                  </div>
                </div>
                <p className={`browser-status ${browserData.passed ? 'compatible-text' : 'incompatible-text'}`}>
                  {browserData.passed ? 'Compatible' : 'Issues Found'}
                </p>
                {browserData.errors.length > 0 && (
                  <div className="browser-errors">
                    {browserData.errors.slice(0, 2).map((err: string, idx: number) => (
                      <p key={idx} className="error-item">
                        {err}
                      </p>
                    ))}
                    {browserData.errors.length > 2 && <p className="error-more">+{browserData.errors.length - 2} more</p>}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Content Analysis */}
      <div className="results-card">
        <h4 className="card-title">📦 Content Analysis</h4>
        <div className="content-grid">
          <div className="content-item">
            <span className="content-icon">🖼️</span>
            <div className="content-info">
              <span className="content-label">Images</span>
              <span className="content-value">{content.imagesLoaded}</span>
            </div>
          </div>
          <div className="content-item">
            <span className="content-icon">🎨</span>
            <div className="content-info">
              <span className="content-label">CSS</span>
              <span className={`content-value ${content.cssLoaded ? 'loaded' : 'failed'}`}>
                {content.cssLoaded ? '✓ Loaded' : '✗ Failed'}
              </span>
            </div>
          </div>
          <div className="content-item">
            <span className="content-icon">⚙️</span>
            <div className="content-info">
              <span className="content-label">JavaScript</span>
              <span className={`content-value ${content.javascriptExecuted ? 'loaded' : 'failed'}`}>
                {content.javascriptExecuted ? '✓ Executed' : '✗ Failed'}
              </span>
            </div>
          </div>
          <div className="content-item">
            <span className="content-icon">📱</span>
            <div className="content-info">
              <span className="content-label">Responsive</span>
              <span className={`content-value ${pageStructure.isResponsive ? 'loaded' : 'failed'}`}>
                {pageStructure.isResponsive ? '✓ Yes' : '? No'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Errors Section */}
      {errors.length > 0 && (
        <div className="error-card">
          <div className="error-header">
            <h4 className="error-title">⚠️ Errors Found</h4>
            <span className="error-count">{errors.length}</span>
          </div>
          <ul className="error-list">
            {errors.map((err: string, idx: number) => (
              <li key={idx} className="error-list-item">{err}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Status Messages */}
      {isLoading && results.status !== 'completed' && (
        <div className="status-message testing">
          <span className="status-icon">⏳</span>
          <p>Testing in progress...</p>
        </div>
      )}

      {results.status === 'completed' && (
        <div className="status-message completed">
          <span className="status-icon">✅</span>
          <p>Test completed successfully!</p>
        </div>
      )}

      {results.status === 'failed' && (
        <div className="status-message failed">
          <span className="status-icon">❌</span>
          <p>Test failed. Please try again.</p>
        </div>
      )}
    </div>
  )
}
