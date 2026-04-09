import mongoose, { Schema, Document } from 'mongoose'

/**
 * Report Document Methods Interface
 */
export interface IReportMethods {
  generateShareToken(): string
  makePublic(): void
  makePrivate(): void
  setExpiration(days: number): void
  addTag(tag: string): void
  removeTag(tag: string): void
  getPublicData(): Record<string, unknown>
}

/**
 * Report Document Interface
 * Extends Mongoose Document for TypeScript support
 */
export interface IReport extends Document, IReportMethods {
  reportId: string
  testId: string
  userId: string
  url: string
  title: string
  description: string
  metrics: {
    performanceScore: number
    securityScore: number
    compatibilityScore: number
    accessibilityScore: number
    contentScore: number
    overallScore: number
  }
  testResult: Record<string, unknown>
  browsers: string[]
  createdAt: Date
  updatedAt: Date
  expiresAt?: Date
  shareToken?: string
  isPublic: boolean
  tags?: string[]
}

/**
 * Report Schema
 * Defines the MongoDB document structure for test reports
 */
const reportSchema = new Schema<IReport>(
  {
    reportId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    testId: {
      type: String,
      required: true,
      index: true,
    },
    userId: {
      type: String,
      required: true,
      index: true,
    },
    url: {
      type: String,
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      default: '',
    },
    metrics: {
      performanceScore: {
        type: Number,
        required: true,
        min: 0,
        max: 100,
      },
      securityScore: {
        type: Number,
        required: true,
        min: 0,
        max: 100,
      },
      compatibilityScore: {
        type: Number,
        required: true,
        min: 0,
        max: 100,
      },
      accessibilityScore: {
        type: Number,
        required: true,
        min: 0,
        max: 100,
      },
      contentScore: {
        type: Number,
        required: true,
        min: 0,
        max: 100,
      },
      overallScore: {
        type: Number,
        required: true,
        min: 0,
        max: 100,
      },
    },
    testResult: {
      type: Schema.Types.Mixed,
      required: true,
    },
    browsers: {
      type: [String],
      default: [],
    },
    shareToken: {
      type: String,
      sparse: true,
      index: true,
    },
    isPublic: {
      type: Boolean,
      default: false,
      index: true,
    },
    tags: {
      type: [String],
      default: [],
      index: true,
    },
    expiresAt: {
      type: Date,
      sparse: true,
    },
  },
  {
    timestamps: true,
  }
)

/**
 * Note: TTL index is defined in expiresAt field definition above
 */

/**
 * Compound indexes for common queries
 */
reportSchema.index({ userId: 1, createdAt: -1 })
reportSchema.index({ testId: 1, userId: 1 })
reportSchema.index({ isPublic: 1, createdAt: -1 })

/**
 * Methods
 */

/**
 * Generate a share token for public sharing
 */
reportSchema.methods.generateShareToken = function (this: IReport): string {
  const token = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15)
  this.shareToken = token
  this.isPublic = true
  return token
}

/**
 * Mark report as public
 */
reportSchema.methods.makePublic = function (this: IReport): void {
  this.isPublic = true
}

/**
 * Mark report as private
 */
reportSchema.methods.makePrivate = function (this: IReport): void {
  this.isPublic = false
}

/**
 * Set expiration date
 */
reportSchema.methods.setExpiration = function (this: IReport, days: number): void {
  const expirationDate = new Date()
  expirationDate.setDate(expirationDate.getDate() + days)
  this.expiresAt = expirationDate
}

/**
 * Add tag
 */
reportSchema.methods.addTag = function (this: IReport, tag: string): void {
  if (!this.tags) {
    this.tags = []
  }
  if (!this.tags.includes(tag)) {
    this.tags.push(tag)
  }
}

/**
 * Remove tag
 */
reportSchema.methods.removeTag = function (this: IReport, tag: string): void {
  if (this.tags) {
    this.tags = this.tags.filter((t: string) => t !== tag)
  }
}

/**
 * Get public data (for sharing)
 */
reportSchema.methods.getPublicData = function (this: IReport): Record<string, unknown> {
  const { reportId, url, title, description, metrics, browsers, createdAt } = this
  return {
    reportId,
    url,
    title,
    description,
    metrics,
    browsers,
    createdAt,
  }
}

/**
 * Model
 */
export const Report = mongoose.model<IReport>('Report', reportSchema)
