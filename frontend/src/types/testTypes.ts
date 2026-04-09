export interface TestResult {
  id: string
  url: string
  status: 'pending' | 'running' | 'completed' | 'failed'
  startTime: string
  endTime?: string
  duration?: number
  summary: {
    overallScore: number
    status: 'healthy' | 'warning' | 'error'
    totalTests: number
    passedTests: number
    failedTests: number
  }
  performance: {
    loadTime: number
    firstPaint?: number
    firstContentfulPaint?: number
    responseTime: number
  }
  security: {
    https: boolean
    httpsStatus: string
    securityHeaders: Record<string, string | boolean>
    vulnerabilities: string[]
  }
  compatibility: {
    chromium: { passed: boolean; errors: string[] }
    firefox: { passed: boolean; errors: string[] }
    webkit: { passed: boolean; errors: string[] }
  }
  content: {
    imagesLoaded: number
    imagesFailed: number
    cssLoaded: boolean
    javascriptExecuted: boolean
    headings: number
    links: number
  }
  accessibility: {
    score: number
    issues: string[]
  }
  pageStructure: {
    hasTitle: boolean
    hasDescription: boolean
    hasViewport: boolean
    isResponsive: boolean
  }
  screenshots?: {
    chromium?: string
    firefox?: string
    webkit?: string
  }
  errors: string[]
}

export interface BrowserResult {
  passed: boolean
  errors: string[]
}

export interface TestProgress {
  id: string
  type: 'progress' | 'test-complete' | 'error'
  progress: number
  currentTest?: string
  message?: string
  data?: TestResult
}

export interface ReportMetrics {
  performanceScore: number
  securityScore: number
  compatibilityScore: number
  accessibilityScore: number
  contentScore: number
  overallScore: number
}

export interface ReportSummary {
  totalTests: number
  passedTests: number
  failedTests: number
  passRate: number
  duration: string | number
}

export interface TestReport {
  reportId: string
  testId: string
  url: string
  title: string
  description: string
  reportDate: string
  browsers: string[]
  testResult: TestResult
  metrics: ReportMetrics
  summary?: ReportSummary
  metadata?: {
    environment?: string
    version?: string
    [key: string]: string | number | boolean | undefined
  }
}
