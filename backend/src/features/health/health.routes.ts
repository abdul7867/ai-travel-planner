import { Router, Request, Response } from 'express';
import mongoose from 'mongoose';
import { env } from '../../shared/config/env';
import { getRedisClient } from '../../shared/config/redis';

// WHY: Health checks are CRITICAL for production monitoring
// WHY: Load balancers use /health to know if server is alive
// WHY: Monitoring tools (Datadog, AWS) poll /health every 30 seconds
// WHY: Detailed health check lets you identify WHICH dependency is down

const router = Router();

/**
 * @route   GET /health
 * @desc    Basic health check (for load balancers)
 * @access  Public
 */
router.get('/', (_req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: Math.floor(process.uptime()),
  });
});

/**
 * @route   GET /health/detailed
 * @desc    Detailed health check with dependency status
 * @access  Public (but could be restricted in production)
 */
router.get('/detailed', async (_req: Request, res: Response) => {
  const checks: Record<string, any> = {};
  let isHealthy = true;

  // Check 1: MongoDB connection
  try {
    const mongoState = mongoose.connection.readyState;
    // 0 = disconnected, 1 = connected, 2 = connecting, 3 = disconnecting
    const mongoStates: Record<number, string> = {
      0: 'disconnected',
      1: 'connected',
      2: 'connecting',
      3: 'disconnecting',
    };
    
    checks.mongodb = {
      status: mongoState === 1 ? 'healthy' : 'unhealthy',
      state: mongoStates[mongoState] || 'unknown',
      database: mongoose.connection.name || 'unknown',
    };

    if (mongoState !== 1) {
      isHealthy = false;
    }
  } catch (error) {
    checks.mongodb = { status: 'unhealthy', error: 'Connection check failed' };
    isHealthy = false;
  }

  // Check 2: Redis connection
  try {
    const redisClient = getRedisClient();
    if (redisClient) {
      const pingResult = await redisClient.ping();
      checks.redis = {
        status: pingResult === 'PONG' ? 'healthy' : 'unhealthy',
        connected: true,
      };
    } else {
      checks.redis = {
        status: 'skipped',
        message: 'Redis not configured (using MemoryStore)',
      };
    }
  } catch (error) {
    checks.redis = { status: 'unhealthy', error: 'Connection check failed' };
    // Redis is optional in dev, don't mark as unhealthy
    if (env.NODE_ENV === 'production') {
      isHealthy = false;
    }
  }

  // Check 3: Memory usage
  const memUsage = process.memoryUsage();
  checks.memory = {
    heapUsed: `${Math.round(memUsage.heapUsed / 1024 / 1024)}MB`,
    heapTotal: `${Math.round(memUsage.heapTotal / 1024 / 1024)}MB`,
    rss: `${Math.round(memUsage.rss / 1024 / 1024)}MB`,
    external: `${Math.round(memUsage.external / 1024 / 1024)}MB`,
  };

  // Check 4: Server info
  checks.server = {
    nodeVersion: process.version,
    environment: env.NODE_ENV,
    uptime: `${Math.floor(process.uptime())}s`,
    pid: process.pid,
  };

  const statusCode = isHealthy ? 200 : 503;

  res.status(statusCode).json({
    success: isHealthy,
    status: isHealthy ? 'healthy' : 'degraded',
    timestamp: new Date().toISOString(),
    checks,
  });
});

/**
 * @route   GET /health/ready
 * @desc    Readiness check (are all dependencies ready?)
 * @access  Public
 */
router.get('/ready', async (_req: Request, res: Response) => {
  const mongoReady = mongoose.connection.readyState === 1;

  if (!mongoReady) {
    res.status(503).json({
      success: false,
      status: 'not_ready',
      message: 'Database not connected',
    });
    return;
  }

  res.status(200).json({
    success: true,
    status: 'ready',
    timestamp: new Date().toISOString(),
  });
});

export default router;
