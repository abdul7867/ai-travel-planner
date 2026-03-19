// Type Guards and Type Checking Utilities
// WHY: Safely check types at runtime and satisfy TypeScript

import { Types } from 'mongoose';
import { ITrip } from '@features/trips/Trip.model';
import { IUser } from '@features/auth/User.model';

// ===========================================
// MONGODB TYPE GUARDS
// ===========================================

/**
 * Check if value is a valid MongoDB ObjectId
 */
export const isValidObjectId = (value: any): value is Types.ObjectId => {
  return Types.ObjectId.isValid(value);
};

/**
 * Check if string is a valid ObjectId string
 */
export const isObjectIdString = (value: string): boolean => {
  return /^[0-9a-fA-F]{24}$/.test(value);
};

// ===========================================
// NULL/UNDEFINED GUARDS
// ===========================================

/**
 * Check if value is defined (not null or undefined)
 */
export const isDefined = <T>(value: T | null | undefined): value is T => {
  return value !== null && value !== undefined;
};

/**
 * Check if value is null or undefined
 */
export const isNullish = (value: any): value is null | undefined => {
  return value === null || value === undefined;
};

/**
 * Assert value is defined, throw if not
 */
export const assertDefined = <T>(
  value: T | null | undefined,
  message: string = 'Value is required'
): T => {
  if (isNullish(value)) {
    throw new Error(message);
  }
  return value;
};

// ===========================================
// OWNERSHIP TYPE GUARDS
// ===========================================

/**
 * Check if user owns a trip
 */
export const isTripOwner = (trip: ITrip, userId: string): boolean => {
  return trip.userId.toString() === userId;
};

/**
 * Check if user owns a resource (generic)
 */
export const isResourceOwner = (
  resource: { userId: Types.ObjectId | string },
  userId: string
): boolean => {
  const resourceUserId = 
    resource.userId instanceof Types.ObjectId 
      ? resource.userId.toString() 
      : resource.userId;
  
  return resourceUserId === userId;
};

// ===========================================
// STRING TYPE GUARDS
// ===========================================

/**
 * Check if string is not empty
 */
export const isNonEmptyString = (value: any): value is string => {
  return typeof value === 'string' && value.trim().length > 0;
};

/**
 * Check if string is a valid email
 */
export const isEmail = (value: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(value);
};

/**
 * Check if string is a valid URL
 */
export const isUrl = (value: string): boolean => {
  try {
    new URL(value);
    return true;
  } catch {
    return false;
  }
};

// ===========================================
// NUMBER TYPE GUARDS
// ===========================================

/**
 * Check if value is a positive number
 */
export const isPositiveNumber = (value: any): value is number => {
  return typeof value === 'number' && value > 0;
};

/**
 * Check if value is within range
 */
export const isInRange = (value: number, min: number, max: number): boolean => {
  return value >= min && value <= max;
};

// ===========================================
// ARRAY TYPE GUARDS
// ===========================================

/**
 * Check if array is not empty
 */
export const isNonEmptyArray = <T>(value: any): value is T[] => {
  return Array.isArray(value) && value.length > 0;
};

/**
 * Filter out null/undefined from array and narrow type
 */
export const filterDefined = <T>(array: (T | null | undefined)[]): T[] => {
  return array.filter(isDefined);
};

// ===========================================
// ENVIRONMENT TYPE GUARDS
// ===========================================

/**
 * Check if running in production
 */
export const isProduction = (): boolean => {
  return process.env.NODE_ENV === 'production';
};

/**
 * Check if running in development
 */
export const isDevelopment = (): boolean => {
  return process.env.NODE_ENV === 'development';
};

/**
 * Check if running in test
 */
export const isTest = (): boolean => {
  return process.env.NODE_ENV === 'test';
};

// ===========================================
// USAGE EXAMPLES
// ===========================================

/**
 * Example 1: Safe ownership check
 * 
 * const trip = await Trip.findById(tripId);
 * if (!trip) return Err("Trip not found");
 * 
 * if (!isTripOwner(trip, userId)) {
 *   return Err("Access denied");
 * }
 */

/**
 * Example 2: Assert required values
 * 
 * const userId = assertDefined(
 *   req.user?.id,
 *   "User ID is required"
 * );
 * // TypeScript knows userId is string here
 */

/**
 * Example 3: Filter arrays safely
 * 
 * const trips = await Promise.all(
 *   tripIds.map(id => Trip.findById(id))
 * );
 * const validTrips = filterDefined(trips);
 * // validTrips has type ITrip[] (no null/undefined)
 */

/**
 * Example 4: Validate input
 * 
 * if (!isNonEmptyString(email) || !isEmail(email)) {
 *   return Err("Invalid email");
 * }
 */
