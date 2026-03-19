// Standardized API Response Types
// WHY: Consistent response format across all endpoints

/**
 * Generic API Response
 * All endpoints return this format
 */
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

/**
 * Success response helper
 */
export const successResponse = <T>(data: T, message?: string): ApiResponse<T> => ({
  success: true,
  data,
  message,
});

/**
 * Error response helper
 */
export const errorResponse = (error: string, statusCode?: number): ApiResponse => ({
  success: false,
  error,
});

/**
 * Paginated response
 */
export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    total: number;
    page: number;
    limit: number;
    pages: number;
  };
}

/**
 * List response with count
 */
export interface ListResponse<T> extends ApiResponse<T[]> {
  count: number;
}

// ===========================================
// API ERROR TYPES
// ===========================================

export class ApiError extends Error {
  constructor(
    public statusCode: number,
    message: string,
    public isOperational: boolean = true
  ) {
    super(message);
    Object.setPrototypeOf(this, ApiError.prototype);
  }
}

/**
 * Common API Errors
 */
export class NotFoundError extends ApiError {
  constructor(resource: string = 'Resource') {
    super(404, `${resource} not found`);
  }
}

export class UnauthorizedError extends ApiError {
  constructor(message: string = 'Not authenticated') {
    super(401, message);
  }
}

export class ForbiddenError extends ApiError {
  constructor(message: string = 'Access denied') {
    super(403, message);
  }
}

export class ValidationError extends ApiError {
  constructor(message: string = 'Validation failed') {
    super(400, message);
  }
}

export class ConflictError extends ApiError {
  constructor(message: string = 'Resource already exists') {
    super(409, message);
  }
}

export class RateLimitError extends ApiError {
  constructor(message: string = 'Rate limit exceeded') {
    super(429, message);
  }
}

// ===========================================
// USAGE EXAMPLES
// ===========================================

/**
 * Example 1: Controller response
 * 
 * import { successResponse } from '@shared/types/api';
 * 
 * export const getTrip = async (req, res) => {
 *   const trip = await Trip.findById(req.params.id);
 *   res.json(successResponse(trip));
 * };
 */

/**
 * Example 2: Custom errors
 * 
 * import { NotFoundError } from '@shared/types/api';
 * 
 * if (!trip) {
 *   throw new NotFoundError('Trip');
 * }
 */

/**
 * Example 3: Error handling middleware
 * 
 * app.use((err, req, res, next) => {
 *   if (err instanceof ApiError) {
 *     res.status(err.statusCode).json(errorResponse(err.message));
 *   }
 * });
 */
