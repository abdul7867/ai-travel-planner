// Performance Monitoring
// WHY: Track API response times and identify bottlenecks

import { Request, Response, NextFunction } from 'express';

/**
 * Performance metrics storage
 */
interface PerformanceMetric {
  route: string;
  method: string;
  duration: number;
  statusCode: number;
  timestamp: Date;
}

const metrics: PerformanceMetric[] = [];
const MAX_METRICS = 1000; // Keep last 1000 requests

/**
 * Performance monitoring middleware
 * Logs response time for each request
 */
export const performanceMonitor = (req: Request, res: Response, next: NextFunction) => {
  const startTime = Date.now();

  // Capture response finish
  res.on('finish', () => {
    const duration = Date.now() - startTime;
    const metric: PerformanceMetric = {
      route: req.route?.path || req.path,
      method: req.method,
      duration,
      statusCode: res.statusCode,
      timestamp: new Date(),
    };

    // Store metric
    metrics.push(metric);

    // Keep only last MAX_METRICS
    if (metrics.length > MAX_METRICS) {
      metrics.shift();
    }

    // Log slow requests (>1 second)
    if (duration > 1000) {
      console.warn(`⚠️  Slow request: ${req.method} ${req.path} (${duration}ms)`);
    }
  });

  next();
};

/**
 * Get performance statistics
 */
export const getPerformanceStats = () => {
  if (metrics.length === 0) {
    return {
      total: 0,
      avgDuration: 0,
      minDuration: 0,
      maxDuration: 0,
      slowRequests: 0,
    };
  }

  const durations = metrics.map((m) => m.duration);

  return {
    total: metrics.length,
    avgDuration: Math.round(durations.reduce((a, b) => a + b, 0) / metrics.length),
    minDuration: Math.min(...durations),
    maxDuration: Math.max(...durations),
    slowRequests: metrics.filter((m) => m.duration > 1000).length,
    byRoute: getStatsByRoute(),
  };
};

/**
 * Get statistics grouped by route
 */
const getStatsByRoute = () => {
  const routeGroups = metrics.reduce((acc, metric) => {
    const key = `${metric.method} ${metric.route}`;
    if (!acc[key]) {
      acc[key] = [];
    }
    acc[key].push(metric.duration);
    return acc;
  }, {} as Record<string, number[]>);

  return Object.entries(routeGroups).map(([route, durations]) => ({
    route,
    count: durations.length,
    avg: Math.round(durations.reduce((a, b) => a + b, 0) / durations.length),
    min: Math.min(...durations),
    max: Math.max(...durations),
  }));
};

/**
 * Clear metrics (useful for testing)
 */
export const clearMetrics = () => {
  metrics.length = 0;
};

/**
 * Get slow requests (>1 second)
 */
export const getSlowRequests = () => {
  return metrics
    .filter((m) => m.duration > 1000)
    .sort((a, b) => b.duration - a.duration)
    .slice(0, 10);
};
