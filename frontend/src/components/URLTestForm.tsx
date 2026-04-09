import React, { useState } from 'react'
import pino from 'pino'

const logger = pino()

interface URLTestFormProps {
  onTestStart: (testId: string, url: string) => void
  isLoading?: boolean
}

export const URLTestForm: React.FC<URLTestFormProps> = ({ onTestStart, isLoading = false }) => {
  const [url, setUrl] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [browsers, setBrowsers] = useState({
    chromium: true,
    firefox: true,
    webkit: true,
  })

  const validateURL = (urlString: string): boolean => {
    try {
      const urlToTest = urlString.startsWith('http') ? urlString : `https://${urlString}`
      new URL(urlToTest)
      return true
    } catch {
      return false
    }
  }

  const handleSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault()
    setError(null)

    // Validate URL
    if (!url.trim()) {
      setError('Please enter a URL')
      return
    }

    if (!validateURL(url)) {
      setError('Please enter a valid URL (e.g., example.com or https://example.com)')
      return
    }

    // Check that at least one browser is selected
    const selectedBrowsers = Object.keys(browsers).filter((key) => browsers[key as keyof typeof browsers])
    if (selectedBrowsers.length === 0) {
      setError('Please select at least one browser')
      return
    }

    try {
      // Call backend API to start test
      const normalizedUrl = url.startsWith('http') ? url : `https://${url}`

      const response = await fetch('http://localhost:5000/api/test-url', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          url: normalizedUrl,
          browsers: selectedBrowsers,
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        setError(errorData.error || 'Failed to start test')
        return
      }

      const data = await response.json()

      if (data.success && data.testId) {
        // Clear form and call callback
        setUrl('')
        onTestStart(data.testId, normalizedUrl)
      } else {
        setError('Failed to start test')
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred'
      logger.error(`Error starting test: ${errorMessage}`)
      setError(`Error: ${errorMessage}`)
    }
  }

  const handleBrowserChange = (browser: string): void => {
    setBrowsers((prev) => ({
      ...prev,
      [browser]: !prev[browser as keyof typeof prev],
    }))
  }

  return (
    <div className="form-card">
      <div className="form-header">
        <h2 className="form-title">🌐 Test Your Website</h2>
        <p className="form-description">Enter any website URL and test it across multiple browsers</p>
      </div>

      <form onSubmit={handleSubmit} className="form-content">
        {/* URL Input */}
        <div className="form-group">
          <label htmlFor="url" className="form-label">
            Website URL
          </label>
          <div className="input-wrapper">
            <span className="input-icon">🔗</span>
            <input
              id="url"
              type="text"
              placeholder="example.com or https://example.com"
              value={url}
              onChange={(e) => {
                setUrl(e.target.value)
                setError(null)
              }}
              disabled={isLoading}
              className="form-input"
            />
          </div>
          <p className="input-hint">Enter any website URL to test it</p>
        </div>

        {/* Browser Selection */}
        <div className="form-group">
          <label className="form-label">Select Browsers</label>
          <div className="browser-grid">
            {(['chromium', 'firefox', 'webkit'] as const).map((browser) => (
              <div key={browser} className="browser-option">
                <input
                  type="checkbox"
                  id={browser}
                  checked={browsers[browser]}
                  onChange={() => handleBrowserChange(browser)}
                  disabled={isLoading}
                  className="browser-checkbox"
                />
                <label htmlFor={browser} className="browser-label">
                  <span className="browser-icon">
                    {browser === 'chromium' && '🌐'}
                    {browser === 'firefox' && '🦊'}
                    {browser === 'webkit' && '🍎'}
                  </span>
                  <span className="browser-name">
                    {browser === 'chromium' && 'Chromium'}
                    {browser === 'firefox' && 'Firefox'}
                    {browser === 'webkit' && 'Safari'}
                  </span>
                </label>
              </div>
            ))}
          </div>
          <p className="input-hint">Select at least one browser</p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="error-box">
            <span className="error-icon">⚠️</span>
            <p className="error-text">{error}</p>
          </div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isLoading}
          className="submit-button"
        >
          <span className="button-icon">{isLoading ? '⏳' : '🚀'}</span>
          {isLoading ? 'Testing Website...' : 'Test Website'}
        </button>
      </form>

      {/* Info Box */}
      <div className="info-section">
        <h3 className="info-title">✨ What will be tested:</h3>
        <ul className="info-list">
          <li>⚡ Performance metrics (load time)</li>
          <li>🔒 Security analysis (HTTPS, headers)</li>
          <li>📱 Browser compatibility</li>
          <li>🎨 Content verification (CSS, images, JS)</li>
          <li>♿ Accessibility checks</li>
          <li>📊 Detailed health report</li>
        </ul>
      </div>
    </div>
  )
}
