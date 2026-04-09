import express, { Express, Request, Response } from 'express'
import cors from 'cors'
import helmet from 'helmet'
import mongoose from 'mongoose'
import urlTestRoutes from './routes/urlTest.js'
import reportRoutes from './routes/reportRoutes.js'

const app: Express = express()
const PORT = process.env.PORT || 5000

// Initialize MongoDB connection
async function initializeDatabase(): Promise<void> {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/smartqa'
    await mongoose.connect(mongoUri)
    // eslint-disable-next-line no-console
    console.log('[SmartQA Backend] MongoDB connected successfully')
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    // eslint-disable-next-line no-console
    console.error('[SmartQA Backend] MongoDB connection failed:', errorMessage)
    // Continue without MongoDB for now
  }
}

// Middleware
app.use(helmet())
app.use(cors())
app.use(express.json())

// Health check endpoint
app.get('/health', (_req: Request, res: Response) => {
  res.status(200).json({ status: 'OK', timestamp: new Date().toISOString() })
})

// API version endpoint
app.get('/api', (_req: Request, res: Response) => {
  res.status(200).json({
    name: 'SmartQA Backend API',
    version: '1.0.0',
    status: 'running',
  })
})

// Placeholder routes - to be implemented
app.get('/api/v1/test-runs', (_req: Request, res: Response) => {
  res.status(200).json({
    message: 'Test runs endpoint - coming soon',
    data: [],
  })
})

// URL Test Routes
app.use('/api', urlTestRoutes)

// Report Routes
app.use('/api', reportRoutes)

// Error handling middleware (placeholder)
app.use((err: unknown, _req: Request, res: Response, _next: (error: unknown) => void): void => {
  const errorMessage = err instanceof Error ? err.message : 'Internal Server Error'
  const statusCode = err instanceof Error && 'status' in err ? (err as Record<string, unknown>).status : 500
  
  // eslint-disable-next-line no-console
  console.error('Error:', errorMessage)
  res.status(statusCode as number).json({
    error: errorMessage,
  })
})

// Start server
async function startServer(): Promise<void> {
  await initializeDatabase()
  
  app.listen(PORT, () => {
    // eslint-disable-next-line no-console
    console.log(`[SmartQA Backend] Server is running on port ${PORT}`)
    // eslint-disable-next-line no-console
    console.log(`[SmartQA Backend] Environment: ${process.env.NODE_ENV || 'development'}`)
  })
}

startServer().catch((error: unknown) => {
  const errorMessage = error instanceof Error ? error.message : 'Unknown error'
  // eslint-disable-next-line no-console
  console.error('[SmartQA Backend] Failed to start server:', errorMessage)
  process.exit(1)
})

export default app
