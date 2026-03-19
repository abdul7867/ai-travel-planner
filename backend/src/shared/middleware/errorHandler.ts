import { Request, Response, NextFunction } from 'express';
import logger from '../utils/logger';
import { AppError } from '../utils/errors';
import { env } from '../config/env';
import { ZodError } from 'zod';

// WHY: Centralized error handling with structured logging
// WHY: Different responses for operational vs programmer errors

/**
 * Global error handler middleware
 * Catches all errors from controllers and middleware
 */
export const errorHandler = (
  err: Error | AppError,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  // Default error details
  let statusCode = 500;
  let message = 'Internal Server Error';
  let type = 'INTERNAL_ERROR';
  let isOperational = false;

  // Handle custom AppError instances
  if (err instanceof AppError) {
    statusCode = err.statusCode;
    message = err.message;
    type = err.type;
    isOperational = err.isOperational;
  }

  // Handle Zod validation errors
  else if (err instanceof ZodError) {
    statusCode = 400;
    message = 'Validation failed';
    type = 'VALIDATION_ERROR';
    isOperational = true;

    // Format Zod errors for better readability
    const zodErrors = err.errors.map((e) => ({
      path: e.path.join('.'),
      message: e.message,
    }));

    logger.warn('Validation error', {
      userId: req.user?.id,
      route: `${req.method} ${req.path}`,
      ip: req.ip,
      errors: zodErrors,
    });

    return res.status(statusCode).json({
      success: false,
      message,
      type,
      errors: zodErrors,
    });
  }

  // Handle Mongoose validation errors
  else if (err.name === 'ValidationError') {
    statusCode = 400;
    message = 'Database validation failed';
    type = 'VALIDATION_ERROR';
    isOperational = true;
  }

  // Handle Mongoose CastError (invalid ObjectId)
  else if (err.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid ID format';
    type = 'VALIDATION_ERROR';
    isOperational = true;
  }

  // Handle JWT errors
  else if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid token';
    type = 'AUTHENTICATION_ERROR';
    isOperational = true;
  } else if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Token expired';
    type = 'AUTHENTICATION_ERROR';
    isOperational = true;
  }

  // Handle MongoDB duplicate key error
  else if ((err as any).code === 11000) {
    statusCode = 409;
    message = 'Resource already exists';
    type = 'CONFLICT_ERROR';
    isOperational = true;
  }

  // Log error with context
  const errorLog = {
    type,
    message: err.message,
    statusCode,
    userId: req.user?.id || 'anonymous',
    route: `${req.method} ${req.path}`,
    ip: req.ip,
    userAgent: req.get('user-agent'),
    stack: err.stack,
  };

  // Log based on severity
  if (isOperational) {
    // Operational errors (expected) - log as warning
    logger.warn('Operational error', errorLog);
  } else {
    // Programmer errors (unexpected) - log as error
    logger.error('Critical error', errorLog);
  }

  // Send response to client
  res.status(statusCode).json({
    success: false,
    message,
    type,
    // Only show stack trace in development
    ...(env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

/**
 * Legacy CustomError class for backward compatibility
 * Use AppError from @shared/utils/errors instead
 * @deprecated
 */
export class CustomError extends Error {
  statusCode: number;
  isOperational: boolean;

  constructor(message: string, statusCode: number = 500) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

