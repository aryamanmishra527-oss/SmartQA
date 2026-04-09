import mongoose, { Schema } from 'mongoose';

export interface ITestResult {
  id: string;
  url: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  startTime: string;
  endTime?: string;
  duration?: number;
  summary: {
    overallScore: number;
    status: 'healthy' | 'warning' | 'error';
    totalTests: number;
    passedTests: number;
    failedTests: number;
  };
  performance: {
    loadTime: number;
    firstPaint?: number;
    firstContentfulPaint?: number;
    responseTime: number;
  };
  security: {
    https: boolean;
    httpsStatus: string;
    securityHeaders: Record<string, string | boolean>;
    vulnerabilities: string[];
  };
  compatibility: {
    chromium: { passed: boolean; errors: string[] };
    firefox: { passed: boolean; errors: string[] };
    webkit: { passed: boolean; errors: string[] };
  };
  content: {
    imagesLoaded: number;
    imagesFailed: number;
    cssLoaded: boolean;
    javascriptExecuted: boolean;
    headings: number;
    links: number;
  };
  accessibility: {
    score: number;
    issues: string[];
  };
  pageStructure: {
    hasTitle: boolean;
    hasDescription: boolean;
    hasViewport: boolean;
    isResponsive: boolean;
  };
  screenshots?: {
    chromium?: string;
    firefox?: string;
    webkit?: string;
  };
  errors: string[];
}

const TestResultSchema = new Schema<ITestResult>({
  id: { type: String, required: true, unique: true },
  url: { type: String, required: true },
  status: { type: String, enum: ['pending', 'running', 'completed', 'failed'], required: true },
  startTime: { type: String, required: true },
  endTime: String,
  duration: Number,
  summary: {
    overallScore: Number,
    status: { type: String, enum: ['healthy', 'warning', 'error'] },
    totalTests: Number,
    passedTests: Number,
    failedTests: Number,
  },
  performance: {
    loadTime: Number,
    firstPaint: Number,
    firstContentfulPaint: Number,
    responseTime: Number,
  },
  security: {
    https: Boolean,
    httpsStatus: String,
    securityHeaders: { type: Schema.Types.Mixed },
    vulnerabilities: [String],
  },
  compatibility: {
    chromium: {
      passed: Boolean,
      errors: [String],
    },
    firefox: {
      passed: Boolean,
      errors: [String],
    },
    webkit: {
      passed: Boolean,
      errors: [String],
    },
  },
  content: {
    imagesLoaded: Number,
    imagesFailed: Number,
    cssLoaded: Boolean,
    javascriptExecuted: Boolean,
    headings: Number,
    links: Number,
  },
  accessibility: {
    score: Number,
    issues: [String],
  },
  pageStructure: {
    hasTitle: Boolean,
    hasDescription: Boolean,
    hasViewport: Boolean,
    isResponsive: Boolean,
  },
  screenshots: {
    chromium: String,
    firefox: String,
    webkit: String,
  },
  errors: [String],
});

export const TestResultModel = mongoose.model<ITestResult>('TestResult', TestResultSchema);
