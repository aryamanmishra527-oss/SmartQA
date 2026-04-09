import { Report, IReport } from '../models/Report.js'
import { randomUUID } from 'crypto'
import pino from 'pino'

const logger = pino()

/**
 * Report Service
 * Handles all report-related business logic
 */
export class ReportService {
  /**
   * Create and save a new report
   */
  static async createReport(
    testId: string,
    userId: string,
    url: string,
    title: string,
    description: string,
    metrics: Record<string, number>,
    testResult: Record<string, unknown>,
    browsers: string[],
    isPublic = false
  ): Promise<IReport> {
    try {
      const reportId = `report_${randomUUID()}`

      const report = new Report({
        reportId,
        testId,
        userId,
        url,
        title,
        description,
        metrics,
        testResult,
        browsers,
        isPublic,
      })

      const savedReport = await report.save()
      logger.info({ reportId }, 'Report created successfully')
      return savedReport
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error'
      logger.error({ error: errorMessage }, 'Failed to create report')
      throw error
    }
  }

  /**
   * Get a report by ID
   */
  static async getReport(reportId: string): Promise<IReport | null> {
    try {
      const report = await Report.findOne({ reportId })
      if (!report) {
        logger.warn({ reportId }, 'Report not found')
      }
      return report
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error'
      logger.error({ error: errorMessage }, 'Failed to fetch report')
      throw error
    }
  }

  /**
   * Get all reports for a user
   */
  static async getReportsByUser(
    userId: string,
    limit = 20,
    offset = 0,
    sort: 'createdAt' | 'overallScore' = 'createdAt'
  ): Promise<{ reports: IReport[]; total: number }> {
    try {
      const sortBy: Record<string, 1 | -1> = sort === 'overallScore' ? { 'metrics.overallScore': -1 } : { createdAt: -1 }

      const query = Report.find({ userId })
      const total = await Report.countDocuments({ userId })
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const reports = await query.sort(sortBy as any).limit(limit).skip(offset).exec()

      logger.info({ userId, count: reports.length, total }, 'User reports fetched')
      return { reports, total }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error'
      logger.error({ error: errorMessage }, 'Failed to fetch user reports')
      throw error
    }
  }

  /**
   * Get reports by test ID
   */
  static async getReportsByTestId(testId: string): Promise<IReport[]> {
    try {
      const reports = await Report.find({ testId }).sort({ createdAt: -1 })
      logger.info({ testId, count: reports.length }, 'Reports by test ID fetched')
      return reports
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error'
      logger.error({ error: errorMessage }, 'Failed to fetch reports by test ID')
      throw error
    }
  }

  /**
   * Get public reports (for sharing)
   */
  static async getPublicReports(limit = 10, offset = 0): Promise<{ reports: IReport[]; total: number }> {
    try {
      const total = await Report.countDocuments({ isPublic: true })
      const reports = await Report.find({ isPublic: true })
        .sort({ createdAt: -1 })
        .limit(limit)
        .skip(offset)
        .exec()

      logger.info({ count: reports.length, total }, 'Public reports fetched')
      return { reports, total }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error'
      logger.error({ error: errorMessage }, 'Failed to fetch public reports')
      throw error
    }
  }

  /**
   * Get report by share token
   */
  static async getReportByShareToken(shareToken: string): Promise<IReport | null> {
    try {
      const report = await Report.findOne({ shareToken, isPublic: true })
      if (!report) {
        logger.warn({ shareToken }, 'Report with share token not found')
      }
      return report
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error'
      logger.error({ error: errorMessage }, 'Failed to fetch report by share token')
      throw error
    }
  }

  /**
   * Update report
   */
  static async updateReport(
    reportId: string,
    userId: string,
    updates: Partial<IReport>
  ): Promise<IReport | null> {
    try {
      // Verify ownership
      const report = await Report.findOne({ reportId, userId })
      if (!report) {
        logger.warn({ reportId, userId }, 'Unauthorized report update attempt')
        return null
      }

      // Update allowed fields
      const allowedFields = ['title', 'description', 'tags', 'isPublic']
      const updateData: Record<string, unknown> = {}

      for (const field of allowedFields) {
        if (field in updates) {
          updateData[field] = updates[field as keyof IReport]
        }
      }

      const updatedReport = await Report.findOneAndUpdate({ reportId, userId }, updateData, { new: true })

      logger.info({ reportId }, 'Report updated successfully')
      return updatedReport
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error'
      logger.error({ error: errorMessage }, 'Failed to update report')
      throw error
    }
  }

  /**
   * Delete report
   */
  static async deleteReport(reportId: string, userId: string): Promise<boolean> {
    try {
      const result = await Report.deleteOne({ reportId, userId })

      if (result.deletedCount === 0) {
        logger.warn({ reportId, userId }, 'Report not found for deletion')
        return false
      }

      logger.info({ reportId }, 'Report deleted successfully')
      return true
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error'
      logger.error({ error: errorMessage }, 'Failed to delete report')
      throw error
    }
  }

  /**
   * Generate share token
   */
  static async generateShareToken(reportId: string, userId: string): Promise<string | null> {
    try {
      const report = await Report.findOne({ reportId, userId })
      if (!report) {
        logger.warn({ reportId, userId }, 'Report not found for share token generation')
        return null
      }

      const token = report.generateShareToken()
      await report.save()

      logger.info({ reportId }, 'Share token generated')
      return token
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error'
      logger.error({ error: errorMessage }, 'Failed to generate share token')
      throw error
    }
  }

  /**
   * Make report public
   */
  static async makeReportPublic(reportId: string, userId: string): Promise<IReport | null> {
    try {
      const report = await Report.findOne({ reportId, userId })
      if (!report) {
        logger.warn({ reportId, userId }, 'Report not found for public access')
        return null
      }

      report.makePublic()
      await report.save()

      logger.info({ reportId }, 'Report made public')
      return report
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error'
      logger.error({ error: errorMessage }, 'Failed to make report public')
      throw error
    }
  }

  /**
   * Make report private
   */
  static async makeReportPrivate(reportId: string, userId: string): Promise<IReport | null> {
    try {
      const report = await Report.findOne({ reportId, userId })
      if (!report) {
        logger.warn({ reportId, userId }, 'Report not found for private access')
        return null
      }

      report.makePrivate()
      report.shareToken = undefined
      await report.save()

      logger.info({ reportId }, 'Report made private')
      return report
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error'
      logger.error({ error: errorMessage }, 'Failed to make report private')
      throw error
    }
  }

  /**
   * Add tag to report
   */
  static async addTag(reportId: string, userId: string, tag: string): Promise<IReport | null> {
    try {
      const report = await Report.findOne({ reportId, userId })
      if (!report) {
        logger.warn({ reportId, userId }, 'Report not found for tag addition')
        return null
      }

      report.addTag(tag)
      await report.save()

      logger.info({ reportId, tag }, 'Tag added to report')
      return report
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error'
      logger.error({ error: errorMessage }, 'Failed to add tag')
      throw error
    }
  }

  /**
   * Search reports by tag
   */
  static async searchByTag(userId: string, tag: string): Promise<IReport[]> {
    try {
      const reports = await Report.find({ userId, tags: tag }).sort({ createdAt: -1 })
      logger.info({ userId, tag, count: reports.length }, 'Reports searched by tag')
      return reports
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error'
      logger.error({ error: errorMessage }, 'Failed to search reports by tag')
      throw error
    }
  }

  /**
   * Search reports by URL
   */
  static async searchByUrl(userId: string, url: string): Promise<IReport[]> {
    try {
      const reports = await Report.find({ userId, url }).sort({ createdAt: -1 })
      logger.info({ userId, url, count: reports.length }, 'Reports searched by URL')
      return reports
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error'
      logger.error({ error: errorMessage }, 'Failed to search reports by URL')
      throw error
    }
  }

  /**
   * Get report statistics for user
   */
  static async getUserStatistics(userId: string): Promise<Record<string, unknown>> {
    try {
      const totalReports = await Report.countDocuments({ userId })
      const publicReports = await Report.countDocuments({ userId, isPublic: true })

      const topReports = await Report.find({ userId })
        .sort({ 'metrics.overallScore': -1 })
        .limit(3)
        .exec()

      const avgScore =
        (await Report.aggregate([
          { $match: { userId } },
          { $group: { _id: null, avgScore: { $avg: '$metrics.overallScore' } } },
        ])) || []

      const statistics = {
        totalReports,
        publicReports,
        privateReports: totalReports - publicReports,
        averageScore: avgScore.length > 0 ? avgScore[0].avgScore : 0,
        topReports: topReports.map((r) => ({
          reportId: r.reportId,
          title: r.title,
          score: r.metrics.overallScore,
        })),
      }

      logger.info({ userId, statistics }, 'User statistics calculated')
      return statistics
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error'
      logger.error({ error: errorMessage }, 'Failed to calculate user statistics')
      throw error
    }
  }
}
