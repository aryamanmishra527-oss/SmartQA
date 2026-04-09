import React, { useEffect, useState } from 'react'

interface TestProgressProps {
  testId: string
  isVisible: boolean
}

export const TestProgress: React.FC<TestProgressProps> = ({ testId, isVisible }) => {
  const [progress, setProgress] = useState(0)
  const [currentTest, setCurrentTest] = useState('Initializing...')
  const [elapsedTime, setElapsedTime] = useState(0)

  useEffect(() => {
    if (!isVisible || !testId) return

    const startTime = Date.now()

    // Update elapsed time
    const updateInterval = setInterval(() => {
      setElapsedTime(Math.floor((Date.now() - startTime) / 1000))
    }, 1000)

    return () => {
      clearInterval(updateInterval)
    }
  }, [isVisible, testId])

  useEffect(() => {
    if (!isVisible || !testId) return

    // Poll for progress updates
    const pollInterval = setInterval(async () => {
      try {
        const response = await fetch(`http://localhost:5000/api/test-url/${testId}`)

        if (!response.ok) {
          return
        }

        const data = await response.json()

        if (data.success && data.data) {
          const testResult = data.data

          // Calculate progress based on status
          if (testResult.status === 'running') {
            // Estimate progress based on summary
            const estimatedProgress = Math.min((testResult.summary?.passedTests || 0) * 30 + 10, 90)
            setProgress(estimatedProgress)
            setCurrentTest(`Testing with ${testResult.summary?.passedTests === 0 ? 'chromium' : 'firefox'}...`)
          } else if (testResult.status === 'completed') {
            setProgress(100)
            setCurrentTest('Test completed!')
          } else if (testResult.status === 'failed') {
            setProgress(0)
            setCurrentTest('Test failed')
          }
        }
      } catch (error) {
        // Silently continue polling
      }
    }, 500)

    return () => {
      clearInterval(pollInterval)
    }
  }, [isVisible, testId])

  if (!isVisible) return null

  const minutes = Math.floor(elapsedTime / 60)
  const seconds = elapsedTime % 60

  return (
    <div className="progress-card">
      <div className="progress-header">
        <h3 className="progress-title">⚡ Test Progress</h3>
        <div className="progress-badge">
          <span className="pulse-dot"></span>
          <span className="badge-text">Running</span>
        </div>
      </div>

      {/* Current Test */}
      <div className="progress-section">
        <div className="section-label">Current Test</div>
        <div className="current-test-display">
          <span className="test-spinner">⏳</span>
          <span className="test-text">{currentTest}</span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="progress-section">
        <div className="progress-header-row">
          <span className="section-label">Overall Progress</span>
          <span className="progress-percentage">{progress}%</span>
        </div>
        <div className="progress-bar-container">
          <div
            className="progress-bar-fill"
            style={{ width: `${progress}%` }}
          ></div>
          <div className="progress-bar-shimmer"></div>
        </div>
      </div>

      {/* Stats Row */}
      <div className="progress-stats">
        <div className="stat-item">
          <span className="stat-icon">⏱️</span>
          <div className="stat-content">
            <span className="stat-label">Elapsed Time</span>
            <span className="stat-value">
              {minutes}:{seconds.toString().padStart(2, '0')}
            </span>
          </div>
        </div>
        <div className="stat-item">
          <span className="stat-icon">🎯</span>
          <div className="stat-content">
            <span className="stat-label">Status</span>
            <span className="stat-value status-active">Testing...</span>
          </div>
        </div>
      </div>
    </div>
  )
}
