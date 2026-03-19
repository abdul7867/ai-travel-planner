// Cache Middleware for Express Routes
// WHY: Automatically cache API responses

import { Request, Response, NextFunction } from 'express';
import { getCache, setCache, CACHE_TTL } from '../utils/cache';
import { isOk } from '../types/result';

/**
 * Cache middleware - caches GET requests
 * 
 * Usage:
 *   router.get('/trips', cacheMiddleware(CACHE_TTL.MEDIUM), getTrips);
 */
export const cacheMiddleware = (ttlSeconds: number = CACHE_TTL.MEDIUM) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    // Only cache GET requests
    if (req.method !== 'GET') {
      return next();
    }

    // Build cache key from URL and user ID
    const userId = (req as any).user?.id || 'anonymous';
    const cacheKey = `route:${req.originalUrl}:user:${userId}`;

    try {
      // Try to get from cache
      const cached = await getCache(cacheKey);

      if (isOk(cached) && cached.data !== null) {
        // Cache hit!
        return res.json(cached.data);
      }

      // Cache miss - store original json method
      const originalJson = res.json.bind(res);

      // Override json method to cache response
      res.json = (body: any) => {
        // Store in cache (fire and forget)
        setCache(cacheKey, body, ttlSeconds).catch((err) => {
          console.error('Cache set error:', err);
        });

        // Send  response
        return originalJson(body);
      };

      next();
    } catch (error) {
      // Cache error - continue without caching
      console.error('Cache middleware error:', error);
      next();
    }
  };
};

/**
 * Cache middleware for specific resource (e.g., trip by ID)
 */
export const cacheResource = (
  prefix: string,
  ttl: number = CACHE_TTL.MEDIUM
) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    if (req.method !== 'GET') {
      return next();
    }

    const resourceId = req.params.id;
    if (!resourceId) {
      return next();
    }

    const cacheKey = `${prefix}${resourceId}`;

    try {
      const cached = await getCache(cacheKey);

      if (isOk(cached) && cached.data !== null) {
        return res.json(cached.data);
      }

      const originalJson = res.json.bind(res);

      res.json = (body: any) => {
        setCache(cacheKey, body, ttl).catch((err) => {
          console.error('Cache set error:', err);
        });

        return originalJson(body);
      };

      next();
    } catch (error) {
      console.error('Cache resource error:', error);
      next();
    }
  };
};

/**
 * No-cache middleware - prevents caching for specific routes
 */
export const noCache = (req: Request, res: Response, next: NextFunction) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  next();
};
