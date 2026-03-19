// Validation Utilities
// WHY: Reusable validation functions with clear error messages

import { Result, Ok, Err } from '../types/result';
import { isValidObjectId, isEmail, isNonEmptyString } from './typeGuards';

// ===========================================
// VALIDATION RESULT TYPE
// ===========================================

export type ValidationResult<T> = Result<T, string[]>;

/**
 * Create validation error with multiple messages
 */
export const ValidationErr = (errors: string[]): ValidationResult<never> => {
  return Err(errors);
};

// ===========================================
// COMMON VALIDATORS
// ===========================================

/**
 * Validate email format
 */
export const validateEmail = (email: string): Result<string, string> => {
  if (!isNonEmptyString(email)) {
    return Err('Email is required');
  }
  
  if (!isEmail(email)) {
    return Err('Invalid email format');
  }
  
  return Ok(email.toLowerCase().trim());
};

/**
 * Validate password strength
 */
export const validatePassword = (password: string): Result<string, string> => {
  if (!isNonEmptyString(password)) {
    return Err('Password is required');
  }
  
  if (password.length < 6) {
    return Err('Password must be at least 6 characters');
  }
  
  if (password.length > 100) {
    return Err('Password cannot exceed 100 characters');
  }
  
  return Ok(password);
};

/**
 * Validate MongoDB ObjectId
 */
export const validateObjectId = (id: string, fieldName: string = 'ID'): Result<string, string> => {
  if (!isNonEmptyString(id)) {
    return Err(`${fieldName} is required`);
  }
  
  if (!isValidObjectId(id)) {
    return Err(`Invalid ${fieldName} format`);
  }
  
  return Ok(id);
};

/**
 * Validate string length
 */
export const validateStringLength = (
  value: string,
  fieldName: string,
  options: { min?: number; max?: number }
): Result<string, string> => {
  if (!isNonEmptyString(value)) {
    return Err(`${fieldName} is required`);
  }
  
  const trimmed = value.trim();
  
  if (options.min && trimmed.length < options.min) {
    return Err(`${fieldName} must be at least ${options.min} characters`);
  }
  
  if (options.max && trimmed.length > options.max) {
    return Err(`${fieldName} cannot exceed ${options.max} characters`);
  }
  
  return Ok(trimmed);
};

/**
 * Validate number range
 */
export const validateNumberRange = (
  value: number,
  fieldName: string,
  options: { min?: number; max?: number }
): Result<number, string> => {
  if (typeof value !== 'number' || isNaN(value)) {
    return Err(`${fieldName} must be a number`);
  }
  
  if (options.min !== undefined && value < options.min) {
    return Err(`${fieldName} must be at least ${options.min}`);
  }
  
  if (options.max !== undefined && value > options.max) {
    return Err(`${fieldName} cannot exceed ${options.max}`);
  }
  
  return Ok(value);
};

/**
 * Validate enum value
 */
export const validateEnum = <T extends string>(
  value: string,
  fieldName: string,
  validValues: readonly T[]
): Result<T, string> => {
  if (!isNonEmptyString(value)) {
    return Err(`${fieldName} is required`);
  }
  
  if (!validValues.includes(value as T)) {
    return Err(
      `${fieldName} must be one of: ${validValues.join(', ')}`
    );
  }
  
  return Ok(value as T);
};

/**
 * Validate array
 */
export const validateArray = <T>(
  value: any,
  fieldName: string,
  options: { minLength?: number; maxLength?: number } = {}
): Result<T[], string> => {
  if (!Array.isArray(value)) {
    return Err(`${fieldName} must be an array`);
  }
  
  if (options.minLength !== undefined && value.length < options.minLength) {
    return Err(`${fieldName} must have at least ${options.minLength} items`);
  }
  
  if (options.maxLength !== undefined && value.length > options.maxLength) {
    return Err(`${fieldName} cannot have more than ${options.maxLength} items`);
  }
  
  return Ok(value);
};

// ===========================================
// VALIDATION COMBINATORS
// ===========================================

/**
 * Combine multiple validation results
 * Returns first error or all data if all succeed
 */
export const validateAll = <T extends any[]>(
  ...results: { [K in keyof T]: Result<T[K], string> }
): Result<T, string[]> => {
  const errors: string[] = [];
  const data: any[] = [];
  
  for (const result of results) {
    if (result.success) {
      data.push(result.data);
    } else {
      errors.push(result.error);
    }
  }
  
  if (errors.length > 0) {
    return Err(errors);
  }
  
  return Ok(data as T);
};

/**
 * Validate object with multiple fields
 */
export const validateObject = <T extends Record<string, any>>(
  validators: { [K in keyof T]: Result<T[K], string> }
): Result<T, string[]> => {
  const errors: string[] = [];
  const data: any = {};
  
  for (const [key, result] of Object.entries(validators)) {
    if (result.success) {
      data[key] = result.data;
    } else {
      errors.push(result.error);
    }
  }
  
  if (errors.length > 0) {
    return Err(errors);
  }
  
  return Ok(data as T);
};

// ===========================================
// USAGE EXAMPLES
// ===========================================

/**
 * Example 1: Validate user registration
 * 
 * const emailResult = validateEmail(req.body.email);
 * const passwordResult = validatePassword(req.body.password);
 * 
 * const validation = validateAll(emailResult, passwordResult);
 * 
 * if (isErr(validation)) {
 *   return res.status(400).json({ errors: validation.error });
 * }
 * 
 * const [email, password] = validation.data;
 */

/**
 * Example 2: Validate trip creation
 * 
 * const result = validateObject({
 *   destination: validateStringLength(
 *     req.body.destination,
 *     'Destination',
 *     { min: 2, max: 100 }
 *   ),
 *   days: validateNumberRange(
 *     req.body.days,
 *     'Days',
 *     { min: 1, max: 30 }
 *   )
 * });
 * 
 * if (isErr(result)) {
 *   return res.status(400).json({ errors: result.error });
 * }
 * 
 * const { destination, days } = result.data;
 */

/**
 * Example 3: Validate enum
 * 
 * const STATUS_VALUES = ['draft', 'active', 'completed'] as const;
 * 
 * const statusResult = validateEnum(
 *   req.body.status,
 *   'Status',
 *   STATUS_VALUES
 * );
 */

// ===========================================
// DOMAIN-SPECIFIC VALIDATORS
// ===========================================

/**
 * Validate trip input (for TDD example)
 */
export const validateTripInput = (input: any): Result<{ destination: string; days: number }, string[]> => {
  const destinationResult = validateStringLength(
    input.destination,
    'Destination',
    { min: 1, max: 100 }
  );
  
  const daysResult = validateNumberRange(
    input.days,
    'Days',
    { min: 1, max: 30 }
  );
  
  return validateObject({
    destination: destinationResult,
    days: daysResult
  });
};
