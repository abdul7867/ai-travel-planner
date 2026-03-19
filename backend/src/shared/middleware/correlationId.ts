import { Request, Response, NextFunction } from 'express';
import logger from '../utils/logger';

// WHY: Correlation IDs link all logs from a single request together
// WHY: When debugging production issues, you can trace a request's entire journey
// WHY: Without correlation IDs, logs from concurrent requests are mixed together

/**
 * Middleware: Attach a unique correlation ID to every request
 * 
 * Flow:
 * 1. Client sends request (with or without X-Correlation-ID header)
 * 2. Middleware generates/uses correlation ID
 * 3. All logs during this request include the correlationId
 * 4. Response includes X-Correlation-ID header
 * 5. Client can use this ID for support tickets
 * 
 * Benefits:
 * - Trace a single request across all log entries
 * - Debug production issues faster (filter logs by correlationId)
 * - Support can look up specific user issues by ID
 */
export const correlationIdMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  // Use existing correlation ID from client, or generate new one
  const correlationId = (req.headers['x-correlation-id'] as string) || generateCorrelationId();

  // Attach to request for access in controllers/services
  (req as any).correlationId = correlationId;

  // Include in response headers for client tracking
  res.setHeader('X-Correlation-ID', correlationId);

  // Log the start of the request with correlation context
  logger.info('Request started', {
    correlationId,
    method: req.method,
    url: req.originalUrl,
    ip: req.ip,
    userAgent: req.get('user-agent')?.substring(0, 100),
    userId: req.user?.id || 'anonymous',
  });

  // Track response completion
  const startTime = Date.now();
  
  res.on('finish', () => {
    const duration = Date.now() - startTime;
    const logData = {
      correlationId,
      method: req.method,
      url: req.originalUrl,
      statusCode: res.statusCode,
      duration: `${duration}ms`,
      userId: req.user?.id || 'anonymous',
    };

    // Log based on status code severity
    if (res.statusCode >= 500) {
      logger.error('Request completed with server error', logData);
    } else if (res.statusCode >= 400) {
      logger.warn('Request completed with client error', logData);
    } else {
      logger.info('Request completed', logData);
    }
  });

  next();
};

/**
 * Generate a short, readable correlation ID
 * Format: req_<timestamp>_<random> (e.g., req_1709789456_a3b8)
 */
function generateCorrelationId(): string {
  const timestamp = Math.floor(Date.now() / 1000).toString(36);
  const random = Math.random().toString(36).substring(2, 6);
  return `req_${timestamp}_${random}`;
}

/**
 * Helper: Get correlation ID from request
 * For use in services that receive the request object
 */
export const getCorrelationId = (req: Request): string => {
  return (req as any).correlationId || 'unknown';
};

/**
 * Type augmentation for Express Request
 */
declare global {
  namespace Express {
    interface Request {
      correlationId?: string;
    }
  }
}
