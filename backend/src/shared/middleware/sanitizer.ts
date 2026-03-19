import { Request, Response, NextFunction } from 'express';
import logger from '../utils/logger';

// WHY: Input sanitization prevents NoSQL injection and XSS attacks
// WHY: MongoDB operators like $gt, $ne, $or can bypass authentication
// WHY: Without sanitization, attacker can send: { email: { $ne: "" } } to match ANY email

/**
 * Strip dangerous MongoDB operators from values
 * Prevents NoSQL injection attacks
 */
const sanitizeValue = (value: any): any => {
  if (typeof value === 'string') {
    // Remove HTML tags (basic XSS prevention)
    value = value.replace(/<[^>]*>/g, '');
    // Remove null bytes
    value = value.replace(/\0/g, '');
    return value;
  }

  if (Array.isArray(value)) {
    return value.map(sanitizeValue);
  }

  if (value !== null && typeof value === 'object') {
    return sanitizeObject(value);
  }

  return value;
};

/**
 * Recursively sanitize an object
 * Removes keys starting with $ (MongoDB operators)
 * Removes keys containing . (field traversal)
 */
const sanitizeObject = (obj: Record<string, any>): Record<string, any> => {
  const sanitized: Record<string, any> = {};

  for (const key of Object.keys(obj)) {
    // Block MongoDB operators ($ prefix)
    if (key.startsWith('$')) {
      logger.warn('Blocked NoSQL injection attempt', { key, value: obj[key] });
      continue;
    }

    // Block dot notation traversal
    if (key.includes('.')) {
      logger.warn('Blocked dot notation injection', { key });
      continue;
    }

    // Block prototype pollution
    if (key === '__proto__' || key === 'constructor' || key === 'prototype') {
      logger.warn('Blocked prototype pollution attempt', { key });
      continue;
    }

    sanitized[key] = sanitizeValue(obj[key]);
  }

  return sanitized;
};

/**
 * Middleware: Sanitize all incoming request data
 * Applied globally before any route handlers
 * 
 * Protects against:
 * 1. NoSQL Injection: { email: { $ne: "" } } → strips $ operators
 * 2. XSS Attacks: <script>alert('xss')</script> → strips HTML tags
 * 3. Prototype Pollution: { __proto__: { admin: true } } → blocks __proto__
 * 4. Dot Notation Injection: { "user.role": "admin" } → blocks dots
 */
export const sanitizeInput = (req: Request, _res: Response, next: NextFunction): void => {
  // Sanitize request body
  if (req.body && typeof req.body === 'object') {
    req.body = sanitizeObject(req.body);
  }

  // Sanitize query parameters
  if (req.query && typeof req.query === 'object') {
    req.query = sanitizeObject(req.query) as any;
  }

  // Sanitize URL parameters
  if (req.params && typeof req.params === 'object') {
    req.params = sanitizeObject(req.params) as any;
  }

  next();
};

/**
 * Middleware: Limit JSON body size
 * Prevents denial-of-service via large payloads
 */
export const limitPayloadSize = (maxSizeKb: number = 100) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const contentLength = parseInt(req.headers['content-length'] || '0', 10);
    const maxBytes = maxSizeKb * 1024;

    if (contentLength > maxBytes) {
      logger.warn('Payload too large', {
        size: contentLength,
        maxAllowed: maxBytes,
        ip: req.ip,
      });
      
      res.status(413).json({
        success: false,
        message: `Payload too large. Maximum size is ${maxSizeKb}KB.`,
        type: 'PAYLOAD_TOO_LARGE',
      });
      return;
    }

    next();
  };
};
