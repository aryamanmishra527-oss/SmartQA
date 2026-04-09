import React, { useState } from 'react'
import { BrowserRouter } from 'react-router-dom'
import { Suspense } from 'react'
import './App.css'
import { URLTestForm } from './components/URLTestForm'
import { TestProgress } from './components/TestProgress'
import { TestResultsDashboard } from './components/TestResultsDashboard'
import './components/ReportViewer.css'

// Phase 5: Web URL Testing Dashboard - Beautiful Design
// Phase 6: Advanced Reporting System
const App: React.FC = () => {
  const [testId, setTestId] = useState<string | null>(null)
  const [testUrl, setTestUrl] = useState<string | null>(null)
  const [isTestRunning, setIsTestRunning] = useState(false)

  const handleTestStart = (newTestId: string, url: string): void => {
    setTestId(newTestId)
    setTestUrl(url)
    setIsTestRunning(true)
  }

  const handleResetTest = (): void => {
    setTestId(null)
    setTestUrl(null)
    setIsTestRunning(false)
  }

  return (
    <BrowserRouter>
      <Suspense fallback={<div>Loading...</div>}>
        <div className="app-container">
          {/* Animated Background */}
          <div className="animated-background"></div>

          {/* Header */}
          <header className="app-header">
            <div className="header-content">
              <div className="header-logo-section">
                <div className="logo-icon">🔍</div>
                <div>
                  <h1 className="header-title">SmartQA</h1>
                  <p className="header-subtitle">Web URL Testing Platform</p>
                </div>
              </div>
              <p className="header-tagline">Test any website across multiple browsers and get comprehensive reports instantly</p>
            </div>
          </header>

          {/* Main Content */}
          <main className="app-main">
            <div className="container">
              {/* Welcome Section */}
              {!testId && (
                <div className="welcome-section">
                  <div className="welcome-card">
                    <h2 className="welcome-title">Ready to test your website?</h2>
                    <p className="welcome-description">
                      Simply paste your URL, select browsers, and get detailed insights about performance, security, and compatibility.
                    </p>
                  </div>
                </div>
              )}

              {/* URL Test Form */}
              <div className="form-section">
                <URLTestForm onTestStart={handleTestStart} isLoading={isTestRunning} />
              </div>

              {/* Test Progress */}
              {testId && (
                <div className="progress-section">
                  <TestProgress testId={testId} isVisible={isTestRunning} />
                </div>
              )}

              {/* Results Dashboard */}
              {testId && testUrl && (
                <div className="results-section">
                  <TestResultsDashboard testId={testId} url={testUrl} isVisible={!isTestRunning} />
                </div>
              )}

              {/* Reset Button */}
              {testId && (
                <div className="reset-section">
                  <button onClick={handleResetTest} className="reset-button">
                    <span className="reset-icon">+</span>
                    Test Another Website
                  </button>
                </div>
              )}
            </div>
          </main>

          {/* Footer */}
          <footer className="app-footer">
            <p>SmartQA Phase 5 © 2026 | Web URL Testing Dashboard</p>
          </footer>
        </div>
      </Suspense>
    </BrowserRouter>
  )
}

export default App
