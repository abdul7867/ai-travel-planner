import { createClient } from 'redis';
import { env } from './env';

// WHY: Redis client for rate limiting across multiple servers
// WHY: Production: shared store prevents bypassing limits via load balancer
// WHY: Development: commented out, uses MemoryStore instead

let redisClient: ReturnType<typeof createClient> | null = null;

/**
 * Connect to Redis (Production only)
 * For development, we use MemoryStore in rate limiter
 */
export const connectRedis = async (): Promise<void> => {
  // DEVELOPMENT: Skip Redis connection
  if (env.NODE_ENV === 'development') {
    console.log('⚠️  Development mode: Using MemoryStore for rate limiting');
    console.log('💡 To enable Redis: Set NODE_ENV=production and add REDIS_URL to .env');
    return;
  }

  // PRODUCTION: Connect to Redis
  try {
    redisClient = createClient({
      url: env.REDIS_URL,
      // WHY: Retry connection if it fails
      socket: {
        reconnectStrategy: (retries) => {
          if (retries > 10) {
            console.error('❌ Redis connection failed after 10 retries');
            return new Error('Redis connection failed');
          }
          return retries * 100; // Wait longer between each retry
        },
      },
    });

    redisClient.on('error', (err) => {
      console.error('❌ Redis Client Error:', err);
    });

    redisClient.on('connect', () => {
      console.log('🔗 Connecting to Redis...');
    });

    redisClient.on('ready', () => {
      console.log('✅ Redis connected successfully');
    });

    await redisClient.connect();
  } catch (error) {
    console.error('❌ Redis connection error:', error);
    console.log('⚠️  Falling back to MemoryStore for rate limiting');
    redisClient = null;
  }
};

/**
 * Get Redis client (returns null if not connected)
 */
export const getRedisClient = () => {
  return redisClient;
};

/**
 * Disconnect from Redis (cleanup on server shutdown)
 */
export const disconnectRedis = async (): Promise<void> => {
  if (redisClient) {
    await redisClient.quit();
    console.log('👋 Redis disconnected');
  }
};
