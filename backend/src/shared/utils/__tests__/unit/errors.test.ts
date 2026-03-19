// Unit tests for Error Classes
// WHY: Verify custom error classes have correct status codes and types

import {
  AppError,
  ValidationError,
  AuthenticationError,
  AuthorizationError,
  NotFoundError,
  ConflictError,
  RateLimitError,
  InternalError,
  ExternalServiceError,
  ServiceUnavailableError,
} from '../../../../shared/utils/errors';

describe('Error Classes - Unit Tests', () => {

  // ============================================================
  // AppError (Base Class)
  // ============================================================
  describe('AppError', () => {
    it('should create error with default values', () => {
      const error = new AppError('Something went wrong');
      
      expect(error.message).toBe('Something went wrong');
      expect(error.statusCode).toBe(500);
      expect(error.type).toBe('APP_ERROR');
      expect(error.isOperational).toBe(true);
      expect(error).toBeInstanceOf(Error);
      expect(error).toBeInstanceOf(AppError);
    });

    it('should create error with custom values', () => {
      const error = new AppError('Custom error', 418, 'TEAPOT_ERROR');
      
      expect(error.statusCode).toBe(418);
      expect(error.type).toBe('TEAPOT_ERROR');
    });

    it('should have a stack trace', () => {
      const error = new AppError('With stack');
      expect(error.stack).toBeDefined();
    });
  });

  // ============================================================
  // Specific Error Classes
  // ============================================================
  describe('ValidationError (400)', () => {
    it('should have status code 400', () => {
      const error = new ValidationError('Invalid input');
      expect(error.statusCode).toBe(400);
      expect(error.type).toBe('VALIDATION_ERROR');
      expect(error.isOperational).toBe(true);
    });

    it('should use default message', () => {
      const error = new ValidationError();
      expect(error.message).toBe('Validation failed');
    });
  });

  describe('AuthenticationError (401)', () => {
    it('should have status code 401', () => {
      const error = new AuthenticationError('Not logged in');
      expect(error.statusCode).toBe(401);
      expect(error.type).toBe('AUTHENTICATION_ERROR');
    });
  });

  describe('AuthorizationError (403)', () => {
    it('should have status code 403', () => {
      const error = new AuthorizationError('Access denied');
      expect(error.statusCode).toBe(403);
      expect(error.type).toBe('AUTHORIZATION_ERROR');
    });
  });

  describe('NotFoundError (404)', () => {
    it('should have status code 404', () => {
      const error = new NotFoundError('Trip not found');
      expect(error.statusCode).toBe(404);
      expect(error.type).toBe('NOT_FOUND_ERROR');
    });
  });

  describe('ConflictError (409)', () => {
    it('should have status code 409', () => {
      const error = new ConflictError('Email already exists');
      expect(error.statusCode).toBe(409);
      expect(error.type).toBe('CONFLICT_ERROR');
    });
  });

  describe('RateLimitError (429)', () => {
    it('should have status code 429', () => {
      const error = new RateLimitError('Too many requests');
      expect(error.statusCode).toBe(429);
      expect(error.type).toBe('RATE_LIMIT_ERROR');
    });
  });

  describe('InternalError (500)', () => {
    it('should have status code 500 and NOT be operational', () => {
      const error = new InternalError('Unexpected failure');
      expect(error.statusCode).toBe(500);
      expect(error.type).toBe('INTERNAL_ERROR');
      expect(error.isOperational).toBe(false); // Programmer error!
    });
  });

  describe('ExternalServiceError (502)', () => {
    it('should have status code 502', () => {
      const error = new ExternalServiceError('API timeout', 'OpenAI');
      expect(error.statusCode).toBe(502);
      expect(error.type).toBe('EXTERNAL_SERVICE_ERROR');
      expect(error.message).toContain('OpenAI');
    });
  });

  describe('ServiceUnavailableError (503)', () => {
    it('should have status code 503 and NOT be operational', () => {
      const error = new ServiceUnavailableError('Database down');
      expect(error.statusCode).toBe(503);
      expect(error.isOperational).toBe(false);
    });
  });

  // ============================================================
  // instanceof checks (important for error handler)
  // ============================================================
  describe('instanceof checks', () => {
    it('all error classes should be instances of AppError', () => {
      expect(new ValidationError()).toBeInstanceOf(AppError);
      expect(new AuthenticationError()).toBeInstanceOf(AppError);
      expect(new AuthorizationError()).toBeInstanceOf(AppError);
      expect(new NotFoundError()).toBeInstanceOf(AppError);
      expect(new ConflictError()).toBeInstanceOf(AppError);
      expect(new RateLimitError()).toBeInstanceOf(AppError);
      expect(new InternalError()).toBeInstanceOf(AppError);
      expect(new ExternalServiceError()).toBeInstanceOf(AppError);
      expect(new ServiceUnavailableError()).toBeInstanceOf(AppError);
    });

    it('all error classes should be instances of Error', () => {
      expect(new ValidationError()).toBeInstanceOf(Error);
      expect(new NotFoundError()).toBeInstanceOf(Error);
    });
  });
});
