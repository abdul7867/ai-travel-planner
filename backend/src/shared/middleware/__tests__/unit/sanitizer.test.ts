// Unit tests for Input Sanitizer Middleware (Sprint 15)
// WHY: Verify NoSQL injection, XSS, and prototype pollution are blocked

import { sanitizeInput, limitPayloadSize } from '../../../../shared/middleware/sanitizer';
import { Request, Response, NextFunction } from 'express';

describe('Sanitizer Middleware - Unit Tests', () => {
  let mockReq: Partial<Request>;
  let mockRes: Partial<Response>;
  let mockNext: NextFunction;

  beforeEach(() => {
    mockReq = {
      body: {},
      query: {} as any,
      params: {} as any,
    };
    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
      setHeader: jest.fn(),
    };
    mockNext = jest.fn();
  });

  // ============================================================
  // NoSQL Injection Prevention
  // ============================================================
  describe('NoSQL Injection Prevention', () => {
    it('should strip MongoDB operators ($ne, $gt, $or) from body', () => {
      // Arrange: Attack payload
      mockReq.body = {
        email: { $ne: '' },          // Matches any non-empty email
        password: { $gt: '' },        // Matches any password
      };

      // Act
      sanitizeInput(mockReq as Request, mockRes as Response, mockNext);

      // Assert: Operators stripped, leaving empty objects
      expect(mockReq.body.email).toEqual({});
      expect(mockReq.body.password).toEqual({});
      expect(mockNext).toHaveBeenCalled();
    });

    it('should strip $or operator from query params', () => {
      // Arrange
      mockReq.query = {
        $or: [{ admin: true }],
      } as any;

      // Act
      sanitizeInput(mockReq as Request, mockRes as Response, mockNext);

      // Assert: $or removed
      expect((mockReq.query as any).$or).toBeUndefined();
    });

    it('should strip nested MongoDB operators', () => {
      // Arrange: Deeply nested attack
      mockReq.body = {
        user: {
          email: { $regex: '.*' },      // Match all emails
          role: { $in: ['admin'] },      // Try to escalate
        },
      };

      // Act
      sanitizeInput(mockReq as Request, mockRes as Response, mockNext);

      // Assert
      expect(mockReq.body.user.email).toEqual({});
      expect(mockReq.body.user.role).toEqual({});
    });
  });

  // ============================================================
  // XSS Prevention
  // ============================================================
  describe('XSS Prevention', () => {
    it('should strip HTML script tags from strings', () => {
      // Arrange
      mockReq.body = {
        name: '<script>alert("xss")</script>John',
        bio: 'Hello <img src="x" onerror="alert(1)">',
      };

      // Act
      sanitizeInput(mockReq as Request, mockRes as Response, mockNext);

      // Assert: Tags removed, text preserved
      expect(mockReq.body.name).toBe('alert("xss")John');
      expect(mockReq.body.bio).toBe('Hello ');
    });

    it('should handle normal input without modification', () => {
      // Arrange
      mockReq.body = {
        destination: 'Paris, France',
        days: 5,
        notes: 'Visit Eiffel Tower & Louvre',
      };

      // Act
      sanitizeInput(mockReq as Request, mockRes as Response, mockNext);

      // Assert: Normal data unchanged
      expect(mockReq.body.destination).toBe('Paris, France');
      expect(mockReq.body.days).toBe(5);
      expect(mockReq.body.notes).toBe('Visit Eiffel Tower & Louvre');
    });
  });

  // ============================================================
  // Prototype Pollution Prevention
  // ============================================================
  describe('Prototype Pollution Prevention', () => {
    it('should block __proto__ keys', () => {
      // Arrange
      mockReq.body = {
        __proto__: { admin: true },
        name: 'Normal User',
      };

      // Act
      sanitizeInput(mockReq as Request, mockRes as Response, mockNext);

      // Assert
      expect(mockReq.body.name).toBe('Normal User');
      // __proto__ should not be in sanitized output
      expect(Object.keys(mockReq.body)).not.toContain('__proto__');
    });

    it('should block constructor and prototype keys', () => {
      // Arrange
      mockReq.body = {
        constructor: { name: 'evil' },
        prototype: { isAdmin: true },
        destination: 'Paris',
      };

      // Act
      sanitizeInput(mockReq as Request, mockRes as Response, mockNext);

      // Assert
      expect(mockReq.body.destination).toBe('Paris');
      expect(Object.keys(mockReq.body)).not.toContain('constructor');
      expect(Object.keys(mockReq.body)).not.toContain('prototype');
    });
  });

  // ============================================================
  // Dot Notation Injection Prevention
  // ============================================================
  describe('Dot Notation Injection Prevention', () => {
    it('should block keys with dots (field traversal)', () => {
      // Arrange
      mockReq.body = {
        'user.role': 'admin',         // Attempt to modify nested field
        'user.plan': 'enterprise',    // Attempt to upgrade plan
        destination: 'Paris',
      };

      // Act
      sanitizeInput(mockReq as Request, mockRes as Response, mockNext);

      // Assert
      expect(mockReq.body.destination).toBe('Paris');
      expect(mockReq.body['user.role']).toBeUndefined();
      expect(mockReq.body['user.plan']).toBeUndefined();
    });
  });

  // ============================================================
  // Edge Cases
  // ============================================================
  describe('Edge Cases', () => {
    it('should handle null/undefined body gracefully', () => {
      // Arrange
      mockReq.body = null;

      // Act & Assert: Should not throw
      expect(() => {
        sanitizeInput(mockReq as Request, mockRes as Response, mockNext);
      }).not.toThrow();
      expect(mockNext).toHaveBeenCalled();
    });

    it('should handle arrays in body', () => {
      // Arrange
      mockReq.body = {
        tags: ['travel', '<script>alert(1)</script>hiking', 'beach'],
      };

      // Act
      sanitizeInput(mockReq as Request, mockRes as Response, mockNext);

      // Assert
      expect(mockReq.body.tags[0]).toBe('travel');
      expect(mockReq.body.tags[1]).toBe('alert(1)hiking');
      expect(mockReq.body.tags[2]).toBe('beach');
    });
  });

  // ============================================================
  // Payload Size Limiter
  // ============================================================
  describe('limitPayloadSize', () => {
    it('should allow requests within size limit', () => {
      // Arrange
      mockReq.headers = { 'content-length': '1024' }; // 1KB
      const middleware = limitPayloadSize(100); // 100KB limit

      // Act
      middleware(mockReq as Request, mockRes as Response, mockNext);

      // Assert
      expect(mockNext).toHaveBeenCalled();
    });

    it('should block requests exceeding size limit', () => {
      // Arrange
      mockReq.headers = { 'content-length': '200000' }; // ~200KB
      const middleware = limitPayloadSize(100); // 100KB limit

      // Act
      middleware(mockReq as Request, mockRes as Response, mockNext);

      // Assert
      expect(mockRes.status).toHaveBeenCalledWith(413);
      expect(mockNext).not.toHaveBeenCalled();
    });
  });
});
