// Integration tests for Health Check endpoints
// WHY: Health checks are critical for production monitoring

import request from 'supertest';
import app from '../../../../app';

describe('Health Check API - Integration Tests', () => {

  // ============================================================
  // GET /health
  // ============================================================
  describe('GET /health', () => {
    it('should return 200 with healthy status', async () => {
      const response = await request(app).get('/health');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.status).toBe('healthy');
      expect(response.body).toHaveProperty('timestamp');
      expect(response.body).toHaveProperty('uptime');
    });

    it('should have ISO-format timestamp', async () => {
      const response = await request(app).get('/health');

      const timestamp = new Date(response.body.timestamp);
      expect(timestamp.toISOString()).toBe(response.body.timestamp);
    });
  });

  // ============================================================
  // GET /health/detailed
  // ============================================================
  describe('GET /health/detailed', () => {
    it('should return detailed health information', async () => {
      const response = await request(app).get('/health/detailed');

      // May be 200 or 503 depending on DB connection in test
      expect([200, 503]).toContain(response.status);
      expect(response.body).toHaveProperty('checks');
      expect(response.body.checks).toHaveProperty('mongodb');
      expect(response.body.checks).toHaveProperty('redis');
      expect(response.body.checks).toHaveProperty('memory');
      expect(response.body.checks).toHaveProperty('server');
    });

    it('should include memory usage information', async () => {
      const response = await request(app).get('/health/detailed');

      expect(response.body.checks.memory).toHaveProperty('heapUsed');
      expect(response.body.checks.memory).toHaveProperty('rss');
    });

    it('should include server info', async () => {
      const response = await request(app).get('/health/detailed');

      expect(response.body.checks.server).toHaveProperty('nodeVersion');
      expect(response.body.checks.server).toHaveProperty('environment');
      expect(response.body.checks.server).toHaveProperty('uptime');
    });
  });

  // ============================================================
  // Security: No auth required for health checks
  // ============================================================
  describe('Security', () => {
    it('should not require authentication', async () => {
      // No Authorization header
      const response = await request(app).get('/health');
      expect(response.status).toBe(200);
    });

    it('should not be rate limited', async () => {
      // Hit health endpoint multiple times rapidly
      const promises = Array.from({ length: 10 }, () =>
        request(app).get('/health')
      );
      const responses = await Promise.all(promises);

      // All should succeed (no 429)
      responses.forEach((response) => {
        expect(response.status).toBe(200);
      });
    });
  });

  // ============================================================
  // 404 handling
  // ============================================================
  describe('404 handling', () => {
    it('should return 404 for unknown routes', async () => {
      const response = await request(app).get('/api/nonexistent');

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
    });
  });

  // ============================================================
  // Security headers (Sprint 15)
  // ============================================================
  describe('Security Headers', () => {
    it('should include security headers in response', async () => {
      const response = await request(app).get('/health');

      // Helmet headers
      expect(response.headers['x-content-type-options']).toBe('nosniff');
      
      // Custom security headers
      expect(response.headers['referrer-policy']).toBeDefined();
    });

    it('should include correlation ID in response', async () => {
      const response = await request(app).get('/health');

      expect(response.headers['x-correlation-id']).toBeDefined();
    });

    it('should use client-provided correlation ID', async () => {
      const correlationId = 'test-correlation-123';

      const response = await request(app)
        .get('/health')
        .set('X-Correlation-ID', correlationId);

      expect(response.headers['x-correlation-id']).toBe(correlationId);
    });
  });
});
