// Cache Utilities
// WHY: Speed up API responses by caching frequently accessed data

import Redis from 'ioredis';
import { env } from '../config/env';
import { Result, Ok, Err } from '../types/result';

// Create Redis client for caching
const redis = new Redis({
  host: env.REDIS_HOST || 'localhost',
  port: env.REDIS_PORT || 6379,
  password: env.REDIS_PASSWORD || undefined,
  retryStrategy: (times) => {
    if (times > 3) {
      console.error('❌ Redis connection failed');
      return null;
    }
    return Math.min(times * 100, 2000);
  },
});

redis.on('error', (err) => console.error('Redis cache error:', err));
redis.on('connect', () => console.log('✅ Redis cache connected'));

/**
 * Cache TTL (Time To Live) in seconds
 */
export const CACHE_TTL = {
  SHORT: 60,           // 1 minute
  MEDIUM: 300,         // 5 minutes
  LONG: 1800,          // 30 minutes
  DAY: 86400,          // 24 hours
} as const;

/**
 * Cache key prefixes
 */
export const CACHE_PREFIX = {
  TRIP: 'trip:',
  USER: 'user:',
  TRIPS_LIST: 'trips:list:',
  SEARCH: 'search:',
} as const;

/**
 * Get value from cache
 */
export const getCache = async <T>(key: string): Promise<Result<T | null, string>> => {
  try {
    const cached = await redis.get(key);
    
    if (!cached) {
      return Ok(null);
    }
    
    const parsed = JSON.parse(cached) as T;
    return Ok(parsed);
  } catch (error: any) {
    return Err(`Cache get error: ${error.message}`);
  }
};

/**
 * Set value in cache with TTL
 */
export const setCache = async (
  key: string,
  value: any,
  ttlSeconds: number = CACHE_TTL.MEDIUM
): Promise<Result<void, string>> => {
  try {
    const serialized = JSON.stringify(value);
    await redis.setex(key, ttlSeconds, serialized);
    return Ok(undefined);
  } catch (error: any) {
    return Err(`Cache set error: ${error.message}`);
  }
};

/**
 * Delete value from cache
 */
export const deleteCache = async (key: string): Promise<Result<void, string>> => {
  try {
    await redis.del(key);
    return Ok(undefined);
  } catch (error: any) {
    return Err(`Cache delete error: ${error.message}`);
  }
};

/**
 * Delete multiple cache keys by pattern
 */
export const deleteCachePattern = async (pattern: string): Promise<Result<number, string>> => {
  try {
    const keys = await redis.keys(pattern);
    
    if (keys.length === 0) {
      return Ok(0);
    }
    
    const deleted = await redis.del(...keys);
    return Ok(deleted);
  } catch (error: any) {
    return Err(`Cache pattern delete error: ${error.message}`);
  }
};

/**
 * Check if key exists in cache
 */
export const hasCache = async (key: string): Promise<boolean> => {
  try {
    const exists = await redis.exists(key);
    return exists === 1;
  } catch {
    return false;
  }
};

/**
 * Get cache TTL (remaining time)
 */
export const getCacheTTL = async (key: string): Promise<number> => {
  try {
    return await redis.ttl(key);
  } catch {
    return -1;
  }
};

/**
 * Invalidate user-specific cache
 */
export const invalidateUserCache = async (userId: string): Promise<void> => {
  await deleteCachePattern(`${CACHE_PREFIX.USER}${userId}:*`);
  await deleteCachePattern(`${CACHE_PREFIX.TRIPS_LIST}${userId}:*`);
  // Also clear route-based cache keys (used by cacheMiddleware)
  await deleteCachePattern(`route:*:user:${userId}`);
};

/**
 * Invalidate trip cache
 */
export const invalidateTripCache = async (tripId: string, userId: string): Promise<void> => {
  await deleteCache(`${CACHE_PREFIX.TRIP}${tripId}`);
  await deleteCachePattern(`${CACHE_PREFIX.TRIPS_LIST}${userId}:*`);
  // Also clear route-based cache keys (used by cacheMiddleware)
  await deleteCachePattern(`route:*:user:${userId}`);
};

/**
 * Cache wrapper - gets from cache or executes function
 */
export const cacheWrapper = async <T>(
  key: string,
  ttl: number,
  fn: () => Promise<T>
): Promise<T> => {
  // Try to get from cache
  const cached = await getCache<T>(key);
  
  if (cached.success && cached.data !== null) {
    return cached.data;
  }
  
  // Execute function
  const result = await fn();
  
  // Store in cache
  await setCache(key, result, ttl);
  
  return result;
};
