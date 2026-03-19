import { Request, Response, NextFunction, Router } from 'express';
import { env } from '../config/env';

// WHY: API versioning allows breaking changes without disrupting existing clients
// WHY: v1 clients keep working while v2 introduces new features/changes
// WHY: Industry standard pattern (GitHub, Stripe, Twitter all use it)

/**
 * API Version configuration
 */
export const API_VERSIONS = {
  V1: 'v1',
  V2: 'v2',
  CURRENT: 'v1', // Default version if not specified
  SUPPORTED: ['v1'], // List of currently supported versions
  DEPRECATED: [] as string[], // Versions that still work but will be removed
} as const;

/**
 * Middleware: Extract API version from URL or header
 * 
 * Supports two versioning strategies:
 * 1. URL Path: /api/v1/trips (preferred, most common)
 * 2. Header: X-API-Version: v1 (for forward compatibility)
 * 
 * If no version specified, uses the current default version.
 */
export const apiVersionMiddleware = (
  req: Request, 
  _res: Response, 
  next: NextFunction
): void => {
  // Strategy 1: Check URL path for version (e.g., /api/v1/trips)
  const pathMatch = req.path.match(/^\/v(\d+)\//);
  if (pathMatch) {
    (req as any).apiVersion = `v${pathMatch[1]}`;
    next();
    return;
  }

  // Strategy 2: Check X-API-Version header
  const headerVersion = req.headers['x-api-version'] as string;
  if (headerVersion) {
    (req as any).apiVersion = headerVersion;
    next();
    return;
  }

  // Default: Use current version
  (req as any).apiVersion = API_VERSIONS.CURRENT;
  next();
};

/**
 * Middleware: Validate requested API version is supported
 * Returns 400 if version is not supported
 */
export const validateApiVersion = (
  req: Request, 
  res: Response, 
  next: NextFunction
): void => {
  const version = (req as any).apiVersion || API_VERSIONS.CURRENT;
  const allValid = [...API_VERSIONS.SUPPORTED, ...API_VERSIONS.DEPRECATED];

  if (!allValid.includes(version)) {
    res.status(400).json({
      success: false,
      message: `API version '${version}' is not supported`,
      type: 'INVALID_API_VERSION',
      supportedVersions: API_VERSIONS.SUPPORTED,
    });
    return;
  }

  // Add deprecation warning header if version is deprecated
  if (API_VERSIONS.DEPRECATED.includes(version)) {
    res.setHeader('X-API-Deprecation-Warning', 
      `API version '${version}' is deprecated. Please migrate to ${API_VERSIONS.CURRENT}.`
    );
    res.setHeader('Sunset', new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toUTCString());
  }

  next();
};

/**
 * Helper: Create versioned router
 * Usage: app.use('/api/v1', createVersionedRouter(v1Routes))
 */
export const createVersionedRouter = (routeRegistrar: (router: Router) => void): Router => {
  const router = Router();
  routeRegistrar(router);
  return router;
};

/**
 * Type augmentation for Express Request
 */
declare global {
  namespace Express {
    interface Request {
      apiVersion?: string;
    }
  }
}
