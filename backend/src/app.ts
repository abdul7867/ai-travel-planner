import express, { Application } from 'express'
import cors from 'cors'
import helmet from 'helmet'
import compression from 'compression'
import cookieParser from 'cookie-parser'
import swaggerUi from 'swagger-ui-express'
import { env } from './shared/config/env'
import { swaggerSpec } from './shared/config/swagger'
import { errorHandler } from './shared/middleware/errorHandler'
import { globalLimiter } from './shared/middleware/rateLimiter'
import { requestLogger, responseTime } from './shared/middleware/requestLogger'
import { performanceMonitor } from './shared/utils/performance'

// Sprint 15: API Hardening & Security imports
import { sanitizeInput, limitPayloadSize } from './shared/middleware/sanitizer'
import { apiVersionMiddleware, validateApiVersion } from './shared/middleware/apiVersion'
import { correlationIdMiddleware } from './shared/middleware/correlationId'
import { corsOptions, securityHeaders } from './shared/middleware/security'

// Feature routes
import authRoutes from './features/auth/auth.routes'
import tripRoutes from './features/trips/trip.routes'
import searchRoutes from './features/search/search.routes'
import healthRoutes from './features/health/health.routes'

// WHY: Create Express app
const app: Application = express()

// ============================================================
// MIDDLEWARE STACK (ORDER MATTERS!)
// ============================================================
// WHY: Each middleware runs in order. Security first, routes last.

// 1. Helmet — secure HTTP headers (XSS, clickjacking, MIME sniffing)
app.use(helmet({
  contentSecurityPolicy: false, // Disable for Swagger UI to work
  crossOriginEmbedderPolicy: false
}))

// 2. Additional security headers (Sprint 15)
app.use(securityHeaders)

// 3. Compression — gzip responses (60-80% bandwidth reduction)
app.use(compression({
  threshold: 1024, // Only compress responses > 1KB
  level: 6 // Compression level (0-9, 6 is balanced)
}))

// 4. Correlation ID — unique request tracking (Sprint 15)
app.use(correlationIdMiddleware)

// 5. Performance monitoring
app.use(performanceMonitor)

// 6. CORS — advanced origin whitelist (Sprint 15)
app.use(cors(corsOptions))

// 7. Body parsers with size limits
app.use(express.json({ limit: '100kb' })) // Limit JSON body size
app.use(express.urlencoded({ extended: true, limit: '100kb' }))

// 7b. Cookie parser — read httpOnly JWT cookie
app.use(cookieParser())

// 8. Input sanitization — prevent NoSQL injection & XSS (Sprint 15)
app.use(sanitizeInput)

// 9. Response time tracking
app.use(responseTime)

// 10. HTTP request logging (Morgan + Winston)
app.use(requestLogger)

// 11. API versioning (Sprint 15)
app.use('/api', apiVersionMiddleware)
app.use('/api', validateApiVersion)

// 12. Global rate limiter (100 requests per 15 minutes per IP/user)
app.use('/api', globalLimiter)

// ============================================================
// HEALTH CHECK ENDPOINTS (no auth, no rate limits)
// ============================================================
app.use('/health', healthRoutes)

// ============================================================
// SWAGGER API DOCUMENTATION
// ============================================================
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customSiteTitle: 'AI Travel Planner API Docs',
  customCss: '.swagger-ui .topbar { display: none }',
  swaggerOptions: {
    persistAuthorization: true,
    docExpansion: 'none',
    filter: true,
  }
}))

// ============================================================
// API ROUTES
// ============================================================
app.use('/api/auth', authRoutes)
app.use('/api/trips', tripRoutes)
app.use('/api/search', searchRoutes)

// ============================================================
// ERROR HANDLING
// ============================================================

// 404 handler (route not found)
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`,
    type: 'NOT_FOUND',
  })
})

// Global error handler (must be last)
app.use(errorHandler)

export default app
