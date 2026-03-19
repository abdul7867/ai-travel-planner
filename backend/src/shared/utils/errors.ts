// WHY: Custom error classes for different error scenarios
// WHY: Better than generic Error - includes statusCode, type, operational flag

/**
 * Base class for operational errors (expected errors we can handle)
 */
export class AppError extends Error {
  public readonly statusCode: number;
  public isOperational: boolean;  // Not readonly - can be changed in subclasses
  public readonly type: string;

  constructor(message: string, statusCode: number = 500, type: string = 'APP_ERROR') {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    this.type = type;

    // Maintains proper stack trace for where error was thrown
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * 400 - Bad Request (invalid input)
 */
export class ValidationError extends AppError {
  constructor(message: string = 'Validation failed') {
    super(message, 400, 'VALIDATION_ERROR');
  }
}

/**
 * 401 - Unauthorized (not authenticated)
 */
export class AuthenticationError extends AppError {
  constructor(message: string = 'Authentication required') {
    super(message, 401, 'AUTHENTICATION_ERROR');
  }
}

/**
 * 403 - Forbidden (authenticated but not authorized)
 */
export class AuthorizationError extends AppError {
  constructor(message: string = 'You do not have permission to access this resource') {
    super(message, 403, 'AUTHORIZATION_ERROR');
  }
}

/**
 * 404 - Not Found
 */
export class NotFoundError extends AppError {
  constructor(message: string = 'Resource not found') {
    super(message, 404, 'NOT_FOUND_ERROR');
  }
}

/**
 * 409 - Conflict (resource already exists)
 */
export class ConflictError extends AppError {
  constructor(message: string = 'Resource already exists') {
    super(message, 409, 'CONFLICT_ERROR');
  }
}

/**
 * 429 - Too Many Requests (rate limit exceeded)
 */
export class RateLimitError extends AppError {
  constructor(message: string = 'Too many requests. Please try again later.') {
    super(message, 429, 'RATE_LIMIT_ERROR');
  }
}

/**
 * 500 - Internal Server Error (unexpected errors)
 */
export class InternalError extends AppError {
  constructor(message: string = 'Internal server error') {
    super(message, 500, 'INTERNAL_ERROR');
    this.isOperational = false; // Unexpected error, not operational
  }
}

/**
 * 502 - Bad Gateway (external service failed)
 */
export class ExternalServiceError extends AppError {
  constructor(message: string = 'External service failed', serviceName?: string) {
    super(
      serviceName ? `${serviceName}: ${message}` : message,
      502,
      'EXTERNAL_SERVICE_ERROR'
    );
  }
}

/**
 * 503 - Service Unavailable (database connection, etc.)
 */
export class ServiceUnavailableError extends AppError {
  constructor(message: string = 'Service temporarily unavailable') {
    super(message, 503, 'SERVICE_UNAVAILABLE_ERROR');
    this.isOperational = false; // Critical infrastructure error
  }
}
