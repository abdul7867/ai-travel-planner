import { Request, Response, NextFunction } from 'express';
import { env } from '../config/env';
import logger from '../utils/logger';

// WHY: Advanced CORS prevents unauthorized domains from accessing the API
// WHY: Simple CORS allows all origins — advanced CORS uses a whitelist
// WHY: Production must restrict which frontends can call the API

/**
 * CORS whitelist configuration
 * Only these origins can access the API
 */
const getAllowedOrigins = (): string[] => {
  if (env.NODE_ENV === 'development') {
    // Development: Allow common local dev servers
    return [
      'http://localhost:3000',   // React default
      'http://localhost:5173',   // Vite default
      'http://localhost:8080',   // Vue default
      'http://127.0.0.1:3000',
      'http://127.0.0.1:5173',
    ];
  }

  // Production: Only allow configured origins
  const origins = env.CORS_ORIGIN.split(',').map(o => o.trim());
  return origins;
};

/**
 * Advanced CORS configuration
 * Features:
 * - Origin whitelist (blocks unauthorized frontends)
 * - Preflight caching (reduces OPTIONS requests)
 * - Credential support (cookies, auth headers)
 * - Specific allowed headers and methods
 */
export const corsOptions = {
  origin: (origin: string | undefined, callback: (err: Error | null, allow?: boolean) => void) => {
    const allowedOrigins = getAllowedOrigins();

    // Allow requests with no origin (mobile apps, Postman, server-to-server)
    if (!origin) {
      callback(null, true);
      return;
    }

    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      logger.warn('CORS blocked request', { origin, allowedOrigins });
      callback(new Error(`Origin ${origin} not allowed by CORS`));
    }
  },
  credentials: true,  // Allow cookies and auth headers
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: [
    'Content-Type',
    'Authorization',
    'X-Correlation-ID',
    'X-API-Version',
    'X-Requested-With',
  ],
  exposedHeaders: [
    'X-Correlation-ID',
    'X-RateLimit-Limit',
    'X-RateLimit-Remaining',
    'X-RateLimit-Reset',
    'X-Response-Time',
  ],
  maxAge: 86400,  // Cache preflight for 24 hours (reduces OPTIONS requests)
};

/**
 * Security headers middleware
 * Adds additional security headers beyond what Helmet provides
 */
export const securityHeaders = (
  _req: Request, 
  res: Response, 
  next: NextFunction
): void => {
  // Prevent caching of sensitive API responses
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  res.setHeader('Surrogate-Control', 'no-store');

  // Prevent browsers from performing MIME type sniffing
  res.setHeader('X-Content-Type-Options', 'nosniff');

  // Referrer policy — don't send referrer to different origins
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');

  // Permissions policy — restrict browser features
  res.setHeader('Permissions-Policy', 
    'camera=(), microphone=(), geolocation=(), payment=()'
  );

  next();
};
