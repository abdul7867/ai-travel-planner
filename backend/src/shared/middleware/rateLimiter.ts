import rateLimit from 'express-rate-limit';
import RedisStore from 'rate-limit-redis';
import { getRedisClient } from '../config/redis';
import { env } from '../config/env';

// WHY: Rate limiting prevents API abuse and controls costs
// WHY: Redis enables rate limiting across multiple servers (production)
// WHY: MemoryStore works for single server (development)

/**
 * Create rate limit store based on environment
 */
const createStore = () => {
  const redisClient = getRedisClient();

  // PRODUCTION: Use Redis store (shared across all servers)
  if (env.NODE_ENV === 'production' && redisClient) {
    console.log('✅ Rate limiter using Redis store (multi-server support)');
    return new RedisStore({
      // @ts-expect-error - RedisStore types not fully compatible with redis v4
      client: redisClient,
      prefix: 'rate-limit:', // Redis key prefix
    });
  }

  // DEVELOPMENT: Use Memory store (single server only)
  console.log('⚠️  Rate limiter using Memory store (development only)');
  return undefined; // express-rate-limit uses MemoryStore by default
};

/**
 * Global rate limiter - applies to all API routes
 * Prevents DDoS attacks and excessive usage
 */
export const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Max 100 requests per 15 minutes per IP/user
  message: {
    success: false,
    message: 'Too many requests from this IP. Please try again after 15 minutes.',
  },
  standardHeaders: true, // Return rate limit info in `RateLimit-*` headers
  legacyHeaders: false, // Disable `X-RateLimit-*` headers
  store: createStore(),
  // WHY: Track by user ID if authenticated, otherwise by IP
  keyGenerator: (req) => {
    return req.user?.id || req.ip || 'unknown';
  },
});

/**
 * Auth rate limiter - for login/register endpoints
 * Stricter to prevent brute force attacks
 */
export const authLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5, // Max 5 login attempts per hour
  message: {
    success: false,
    message: 'Too many login attempts. Please try again after 1 hour.',
  },
  standardHeaders: true,
  legacyHeaders: false,
  store: createStore(),
  skipSuccessfulRequests: true, // Don't count successful logins
  // WHY: Track by IP (user not authenticated yet)
  keyGenerator: (req) => req.ip || 'unknown',
});

/**
 * AI generation rate limiter - for expensive OpenAI API calls
 * Very strict to control costs
 */
export const aiGenerationLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5, // Max 5 AI generations per hour per user
  message: {
    success: false,
    message: 'AI generation limit reached (5 per hour). Please try again later.',
  },
  standardHeaders: true,
  legacyHeaders: false,
  store: createStore(),
  // WHY: Must track by user ID (not IP - prevents abuse)
  keyGenerator: (req) => {
    if (!req.user?.id) {
      throw new Error('Authentication required for AI generation');
    }
    return `ai-gen:${req.user.id}`; // Prefix for clarity in Redis
  },
});

/**
 * Search rate limiter - for vector search queries
 * Moderate limit (search is cheaper than AI generation)
 */
export const searchLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 20, // Max 20 searches per hour per user
  message: {
    success: false,
    message: 'Search limit reached (20 per hour). Please try again later.',
  },
  standardHeaders: true,
  legacyHeaders: false,
  store: createStore(),
  keyGenerator: (req) => {
    return req.user?.id || req.ip || 'unknown';
  },
});

/**
 * CRUD operations limiter - for create/update/delete
 * Prevents spam and abuse
 */
export const crudLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 50, // Max 50 create/update/delete per hour
  message: {
    success: false,
    message: 'Too many operations. Please try again after 1 hour.',
  },
  standardHeaders: true,
  legacyHeaders: false,
  store: createStore(),
  keyGenerator: (req) => {
    return req.user?.id || req.ip || 'unknown';
  },
});
