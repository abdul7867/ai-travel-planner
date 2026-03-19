import morgan from 'morgan';
import { Request, Response } from 'express';
import logger, { morganStream } from '../utils/logger';
import { env } from '../config/env';

// WHY: Log all HTTP requests for debugging and monitoring
// WHY: Different formats for dev (detailed) vs production (concise)

/**
 * Custom Morgan token for user ID (from JWT)
 */
morgan.token('user-id', (req: Request) => {
  return req.user?.id || 'anonymous';
});

/**
 * Custom Morgan token for response time in ms
 */
morgan.token('response-time-ms', (req: Request, res: Response) => {
  const responseTime = res.getHeader('X-Response-Time');
  return responseTime ? `${responseTime}ms` : '-';
});

/**
 * Development format - detailed, colorized
 */
const devFormat = ':method :url :status :response-time ms - :user-id';

/**
 * Production format - JSON structured logging
 */
const prodFormat = JSON.stringify({
  method: ':method',
  url: ':url',
  status: ':status',
  responseTime: ':response-time ms',
  userId: ':user-id',
  ip: ':remote-addr',
  userAgent: ':user-agent',
});

/**
 * Create Morgan middleware based on environment
 */
export const requestLogger = morgan(
  env.NODE_ENV === 'production' ? prodFormat : devFormat,
  {
    stream: morganStream,
    // Skip logging for health check endpoint
    skip: (req: Request) => req.path === '/health',
  }
);

/**
 * Response time middleware
 * Adds X-Response-Time header to all responses
 */
export const responseTime = (req: Request, res: Response, next: Function) => {
  const start = Date.now();

  res.on('finish', () => {
    const duration = Date.now() - start;

    // Log slow requests as warnings
    if (duration > 1000) {
      logger.warn('Slow request detected', {
        method: req.method,
        url: req.url,
        duration: `${duration}ms`,
        userId: req.user?.id,
      });
    }
  });

  next();
};
