// TypeScript Utilities - Central Export
// Import advanced patterns from single location

// Result Pattern
export {
  Result,
  Ok,
  Err,
  isOk,
  isErr,
  unwrap,
  unwrapOr,
  map,
  mapErr
} from './types/result';

// API Response Types
export {
  ApiResponse,
  PaginatedResponse,
  ListResponse,
  successResponse,
  errorResponse,
  ApiError,
  NotFoundError,
  UnauthorizedError,
  ForbiddenError,
  ValidationError,
  ConflictError,
  RateLimitError
} from './types/api';

// Type Guards
export {
  isValidObjectId,
  isObjectIdString,
  isDefined,
  isNullish,
  assertDefined,
  isTripOwner,
  isResourceOwner,
  isNonEmptyString,
  isEmail,
  isUrl,
  isPositiveNumber,
  isInRange,
  isNonEmptyArray,
  filterDefined,
  isProduction,
  isDevelopment,
  isTest
} from './utils/typeGuards';

// Environment Utilities
export {
  requireEnv,
  getEnv,
  getEnvAsNumber,
  requireEnvAsNumber,
  getEnvAsBoolean,
  getEnvAsArray,
  validateEnv,
  config,
  type Config
} from './utils/env';

// Async Utilities
export {
  tryCatch,
  tryCatchSync,
  tryCatchMap,
  retry,
  parallel,
  sequence,
  timeout
} from './utils/async';

// Validation Utilities
export {
  ValidationResult,
  ValidationErr,
  validateEmail,
  validatePassword,
  validateObjectId,
  validateStringLength,
  validateNumberRange,
  validateEnum,
  validateArray,
  validateAll,
  validateObject
} from './utils/validation';
