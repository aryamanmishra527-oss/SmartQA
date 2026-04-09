import { Router, Request, Response } from 'express'
import { randomUUID } from 'crypto'
import { urlTester } from '../services/urlTester.js'
import pino from 'pino'

const logger = pino()
const router = Router()

/**
 * POST /api/test-url
 * Start a URL test
 */
router.post('/test-url', async (req: Request, res: Response): Promise<void> => {
  try {
    const { url, browsers = ['chromium', 'firefox', 'webkit'] } = req.body

    if (!url) {
      res.status(400).json({
        error: 'URL is required',
        success: false,
      })
      return
    }

    // Validate URL format
    try {
      new URL(url.startsWith('http') ? url : `https://${url}`)
    } catch {
      res.status(400).json({
        error: 'Invalid URL format',
        success: false,
      })
      return
    }

    // Generate test ID
    const testId = randomUUID()

    res.status(200).json({
      success: true,
      testId,
      url,
      message: 'Test started',
    })

    // Run test in background
    urlTester.testURL(url, testId, browsers).catch((error: unknown) => {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error'
      logger.error(`Background test failed for ${testId}: ${errorMessage}`)
    })
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    logger.error(`Error starting test: ${errorMessage}`)
    res.status(500).json({
      error: 'Failed to start test',
      success: false,
      message: errorMessage,
    })
  }
})

/**
 * GET /api/test-url/:testId
 * Get test results
 */
router.get('/test-url/:testId', async (req: Request, res: Response): Promise<void> => {
  try {
    const { testId } = req.params
    const result = await urlTester.getResult(testId)

    if (!result) {
      res.status(404).json({
        error: 'Test not found',
        success: false,
      })
      return
    }

    res.status(200).json({
      success: true,
      data: result,
    })
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    logger.error(`Error getting test result: ${errorMessage}`)
    res.status(500).json({
      error: 'Failed to get test result',
      success: false,
      message: errorMessage,
    })
  }
})

/**
 * GET /api/test-url/history/all
 * Get all test results
 */
router.get('/test-url/history/all', (_req: Request, res: Response): void => {
  try {
    const results = urlTester.getAllResults()

    res.status(200).json({
      success: true,
      count: results.length,
      data: results,
    })
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    logger.error(`Error getting test history: ${errorMessage}`)
    res.status(500).json({
      error: 'Failed to get test history',
      success: false,
      message: errorMessage,
    })
  }
})

/**
 * DELETE /api/test-url/cleanup
 * Clear old test results
 */
router.delete('/test-url/cleanup', (req: Request, res: Response): void => {
  try {
    const { maxAge = 24 * 60 * 60 * 1000 } = req.body

    urlTester.clearOldResults(maxAge)

    res.status(200).json({
      success: true,
      message: 'Old results cleared',
    })
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    logger.error(`Error cleaning up results: ${errorMessage}`)
    res.status(500).json({
      error: 'Failed to cleanup results',
      success: false,
      message: errorMessage,
    })
  }
})

export default router
