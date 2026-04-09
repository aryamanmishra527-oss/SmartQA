import { Router, Request, Response } from 'express'
import { ReportService } from '../services/reportService.js'
import pino from 'pino'

const logger = pino()
const router = Router()

/**
 * POST /api/reports/generate
 * Generate and save a new report
 */
router.post('/reports/generate', async (req: Request, res: Response): Promise<void> => {
  try {
    const { testId, userId, url, title, description, metrics, testResult, browsers, isPublic } = req.body

    // Validate required fields
    if (!testId || !userId || !url || !title || !metrics || !testResult) {
      res.status(400).json({
        success: false,
        error: 'Missing required fields: testId, userId, url, title, metrics, testResult',
      })
      return
    }

    // Validate metrics structure
    if (
      !metrics.performanceScore ||
      metrics.performanceScore === undefined ||
      metrics.securityScore === undefined ||
      metrics.compatibilityScore === undefined ||
      metrics.accessibilityScore === undefined ||
      metrics.contentScore === undefined ||
      metrics.overallScore === undefined
    ) {
      res.status(400).json({
        success: false,
        error: 'Metrics must include all required scores',
      })
      return
    }

    // Create report
    const report = await ReportService.createReport(
      testId,
      userId,
      url,
      title,
      description || '',
      metrics,
      testResult,
      browsers || [],
      isPublic || false
    )

    res.status(201).json({
      success: true,
      message: 'Report generated and saved successfully',
      data: {
        reportId: report.reportId,
        url: report.url,
        title: report.title,
        metrics: report.metrics,
        createdAt: report.createdAt,
      },
    })
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    logger.error({ error: errorMessage }, 'Failed to generate report')

    res.status(500).json({
      success: false,
      error: 'Failed to generate report',
      details: errorMessage,
    })
  }
})

/**
 * GET /api/reports/:id
 * Get a specific report by ID
 */
router.get('/reports/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params

    if (!id) {
      res.status(400).json({
        success: false,
        error: 'Report ID is required',
      })
      return
    }

    const report = await ReportService.getReport(id)

    if (!report) {
      res.status(404).json({
        success: false,
        error: 'Report not found',
      })
      return
    }

    res.status(200).json({
      success: true,
      data: report,
    })
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    logger.error({ error: errorMessage }, 'Failed to fetch report')

    res.status(500).json({
      success: false,
      error: 'Failed to fetch report',
      details: errorMessage,
    })
  }
})

/**
 * GET /api/reports
 * Get all reports for a user
 */
router.get('/reports', async (req: Request, res: Response): Promise<void> => {
  try {
    const { userId, limit = '20', offset = '0', sort = 'createdAt' } = req.query

    if (!userId) {
      res.status(400).json({
        success: false,
        error: 'User ID is required',
      })
      return
    }

    const parsedLimit = parseInt(limit as string) || 20
    const parsedOffset = parseInt(offset as string) || 0

    const { reports, total } = await ReportService.getReportsByUser(
      userId as string,
      parsedLimit,
      parsedOffset,
      (sort as 'createdAt' | 'overallScore') || 'createdAt'
    )

    res.status(200).json({
      success: true,
      data: {
        reports,
        total,
        limit: parsedLimit,
        offset: parsedOffset,
        hasMore: parsedOffset + parsedLimit < total,
      },
    })
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    logger.error({ error: errorMessage }, 'Failed to fetch user reports')

    res.status(500).json({
      success: false,
      error: 'Failed to fetch reports',
      details: errorMessage,
    })
  }
})

/**
 * GET /api/reports/test/:testId
 * Get all reports for a specific test
 */
router.get('/reports/test/:testId', async (req: Request, res: Response): Promise<void> => {
  try {
    const { testId } = req.params

    if (!testId) {
      res.status(400).json({
        success: false,
        error: 'Test ID is required',
      })
      return
    }

    const reports = await ReportService.getReportsByTestId(testId)

    res.status(200).json({
      success: true,
      data: {
        reports,
        count: reports.length,
      },
    })
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    logger.error({ error: errorMessage }, 'Failed to fetch reports by test ID')

    res.status(500).json({
      success: false,
      error: 'Failed to fetch reports',
      details: errorMessage,
    })
  }
})

/**
 * GET /api/reports/share/:token
 * Get public report by share token
 */
router.get('/reports/share/:token', async (req: Request, res: Response): Promise<void> => {
  try {
    const { token } = req.params

    if (!token) {
      res.status(400).json({
        success: false,
        error: 'Share token is required',
      })
      return
    }

    const report = await ReportService.getReportByShareToken(token)

    if (!report) {
      res.status(404).json({
        success: false,
        error: 'Report not found or not shared',
      })
      return
    }

    res.status(200).json({
      success: true,
      data: report.getPublicData(),
    })
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    logger.error({ error: errorMessage }, 'Failed to fetch shared report')

    res.status(500).json({
      success: false,
      error: 'Failed to fetch report',
      details: errorMessage,
    })
  }
})

/**
 * PUT /api/reports/:id
 * Update report metadata
 */
router.put('/reports/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params
    const { userId, ...updates } = req.body

    if (!id || !userId) {
      res.status(400).json({
        success: false,
        error: 'Report ID and User ID are required',
      })
      return
    }

    const updatedReport = await ReportService.updateReport(id, userId, updates)

    if (!updatedReport) {
      res.status(403).json({
        success: false,
        error: 'Unauthorized or report not found',
      })
      return
    }

    res.status(200).json({
      success: true,
      message: 'Report updated successfully',
      data: updatedReport,
    })
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    logger.error({ error: errorMessage }, 'Failed to update report')

    res.status(500).json({
      success: false,
      error: 'Failed to update report',
      details: errorMessage,
    })
  }
})

/**
 * DELETE /api/reports/:id
 * Delete a report
 */
router.delete('/reports/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params
    const { userId } = req.body

    if (!id || !userId) {
      res.status(400).json({
        success: false,
        error: 'Report ID and User ID are required',
      })
      return
    }

    const deleted = await ReportService.deleteReport(id, userId)

    if (!deleted) {
      res.status(403).json({
        success: false,
        error: 'Unauthorized or report not found',
      })
      return
    }

    res.status(200).json({
      success: true,
      message: 'Report deleted successfully',
    })
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    logger.error({ error: errorMessage }, 'Failed to delete report')

    res.status(500).json({
      success: false,
      error: 'Failed to delete report',
      details: errorMessage,
    })
  }
})

/**
 * POST /api/reports/:id/share
 * Generate share token for report
 */
router.post('/reports/:id/share', async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params
    const { userId } = req.body

    if (!id || !userId) {
      res.status(400).json({
        success: false,
        error: 'Report ID and User ID are required',
      })
      return
    }

    const shareToken = await ReportService.generateShareToken(id, userId)

    if (!shareToken) {
      res.status(403).json({
        success: false,
        error: 'Unauthorized or report not found',
      })
      return
    }

    res.status(200).json({
      success: true,
      message: 'Share token generated successfully',
      data: {
        shareToken,
        shareUrl: `/share/${shareToken}`,
      },
    })
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    logger.error({ error: errorMessage }, 'Failed to generate share token')

    res.status(500).json({
      success: false,
      error: 'Failed to generate share token',
      details: errorMessage,
    })
  }
})

/**
 * POST /api/reports/:id/public
 * Make report public
 */
router.post('/reports/:id/public', async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params
    const { userId } = req.body

    if (!id || !userId) {
      res.status(400).json({
        success: false,
        error: 'Report ID and User ID are required',
      })
      return
    }

    const report = await ReportService.makeReportPublic(id, userId)

    if (!report) {
      res.status(403).json({
        success: false,
        error: 'Unauthorized or report not found',
      })
      return
    }

    res.status(200).json({
      success: true,
      message: 'Report made public successfully',
      data: report,
    })
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    logger.error({ error: errorMessage }, 'Failed to make report public')

    res.status(500).json({
      success: false,
      error: 'Failed to make report public',
      details: errorMessage,
    })
  }
})

/**
 * POST /api/reports/:id/private
 * Make report private
 */
router.post('/reports/:id/private', async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params
    const { userId } = req.body

    if (!id || !userId) {
      res.status(400).json({
        success: false,
        error: 'Report ID and User ID are required',
      })
      return
    }

    const report = await ReportService.makeReportPrivate(id, userId)

    if (!report) {
      res.status(403).json({
        success: false,
        error: 'Unauthorized or report not found',
      })
      return
    }

    res.status(200).json({
      success: true,
      message: 'Report made private successfully',
      data: report,
    })
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    logger.error({ error: errorMessage }, 'Failed to make report private')

    res.status(500).json({
      success: false,
      error: 'Failed to make report private',
      details: errorMessage,
    })
  }
})

/**
 * GET /api/reports/user/:userId/stats
 * Get user statistics
 */
router.get('/reports/user/:userId/stats', async (req: Request, res: Response): Promise<void> => {
  try {
    const { userId } = req.params

    if (!userId) {
      res.status(400).json({
        success: false,
        error: 'User ID is required',
      })
      return
    }

    const statistics = await ReportService.getUserStatistics(userId)

    res.status(200).json({
      success: true,
      data: statistics,
    })
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    logger.error({ error: errorMessage }, 'Failed to fetch user statistics')

    res.status(500).json({
      success: false,
      error: 'Failed to fetch statistics',
      details: errorMessage,
    })
  }
})

export default router
