// Unit tests for Error Handler Middleware
// WHY: The error handler is the last line of defense — critical to test

import { errorHandler } from '../../../../shared/middleware/errorHandler';
import { AppError, ValidationError, NotFoundError, AuthorizationError } from '../../../../shared/utils/errors';
import { Request, Response, NextFunction } from 'express';
import { ZodError, ZodIssue } from 'zod';

// Mock logger to prevent console output during tests
jest.mock('../../../../shared/utils/logger', () => ({
  __esModule: true,
  default: {
    error: jest.fn(),
    warn: jest.fn(),
    info: jest.fn(),
  },
}));

describe('ErrorHandler Middleware - Unit Tests', () => {
  let mockReq: Partial<Request>;
  let mockRes: Partial<Response>;
  let mockNext: NextFunction;

  beforeEach(() => {
    mockReq = {
      method: 'POST',
      path: '/api/trips',
      ip: '127.0.0.1',
      user: { id: 'user123', email: 'test@example.com' },
      get: jest.fn().mockReturnValue('Mozilla/5.0'),
    };
    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
    mockNext = jest.fn();
  });

  // ============================================================
  // AppError handling
  // ============================================================
  describe('AppError handling', () => {
    it('should handle ValidationError with 400 status', () => {
      const error = new ValidationError('Invalid input');

      errorHandler(error, mockReq as Request, mockRes as Response, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: false,
          message: 'Invalid input',
          type: 'VALIDATION_ERROR',
        })
      );
    });

    it('should handle NotFoundError with 404 status', () => {
      const error = new NotFoundError('Trip not found');

      errorHandler(error, mockReq as Request, mockRes as Response, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(404);
    });

    it('should handle AuthorizationError with 403 status', () => {
      const error = new AuthorizationError('Not your trip');

      errorHandler(error, mockReq as Request, mockRes as Response, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(403);
    });
  });

  // ============================================================
  // Zod validation errors
  // ============================================================
  describe('Zod validation errors', () => {
    it('should format Zod errors with field paths', () => {
      const zodIssues: ZodIssue[] = [
        {
          code: 'too_small',
          minimum: 2,
          type: 'string',
          inclusive: true,
          exact: false,
          message: 'Name must be at least 2 characters',
          path: ['body', 'name'],
        },
      ];
      const error = new ZodError(zodIssues);

      errorHandler(error, mockReq as Request, mockRes as Response, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: false,
          message: 'Validation failed',
          type: 'VALIDATION_ERROR',
          errors: expect.arrayContaining([
            expect.objectContaining({
              path: 'body.name',
              message: 'Name must be at least 2 characters',
            }),
          ]),
        })
      );
    });
  });

  // ============================================================
  // Mongoose errors
  // ============================================================
  describe('Mongoose errors', () => {
    it('should handle CastError (invalid ObjectId)', () => {
      const error = new Error('Cast to ObjectId failed');
      error.name = 'CastError';

      errorHandler(error, mockReq as Request, mockRes as Response, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'Invalid ID format',
        })
      );
    });

    it('should handle duplicate key error (11000)', () => {
      const error: any = new Error('Duplicate key');
      error.code = 11000;

      errorHandler(error, mockReq as Request, mockRes as Response, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(409);
      expect(mockRes.json).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'Resource already exists',
        })
      );
    });
  });

  // ============================================================
  // JWT errors
  // ============================================================
  describe('JWT errors', () => {
    it('should handle invalid JWT token', () => {
      const error = new Error('jwt malformed');
      error.name = 'JsonWebTokenError';

      errorHandler(error, mockReq as Request, mockRes as Response, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(401);
      expect(mockRes.json).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'Invalid token',
        })
      );
    });

    it('should handle expired JWT token', () => {
      const error = new Error('jwt expired');
      error.name = 'TokenExpiredError';

      errorHandler(error, mockReq as Request, mockRes as Response, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(401);
      expect(mockRes.json).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'Token expired',
        })
      );
    });
  });

  // ============================================================
  // Unknown errors
  // ============================================================
  describe('Unknown errors', () => {
    it('should handle generic errors with 500 status', () => {
      const error = new Error('Something unexpected');

      errorHandler(error, mockReq as Request, mockRes as Response, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: false,
          message: 'Internal Server Error',
        })
      );
    });

    it('should not expose stack trace in production', () => {
      // Temporarily set NODE_ENV to production
      const originalEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = 'production';

      const error = new Error('Secret error details');

      errorHandler(error, mockReq as Request, mockRes as Response, mockNext);

      const jsonCall = (mockRes.json as jest.Mock).mock.calls[0][0];
      expect(jsonCall.stack).toBeUndefined();

      // Restore
      process.env.NODE_ENV = originalEnv;
    });
  });
});
