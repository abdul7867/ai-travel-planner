// Safe Async Utilities
// WHY: Handle async operations that return Result instead of throwing

import { Result, Ok, Err } from '../types/result';

/**
 * Wrap an async function to return Result instead of throwing
 * 
 * Before:
 *   const user = await User.findById(id);  // Might throw
 * 
 * After:
 *   const result = await tryCatch(() => User.findById(id));
 *   if (isOk(result)) { ... }
 */
export const tryCatch = async <T>(
  fn: () => Promise<T>
): Promise<Result<T, string>> => {
  try {
    const data = await fn();
    return Ok(data);
  } catch (error: any) {
    return Err(error.message || 'Unknown error');
  }
};

/**
 * Wrap a synchronous function to return Result
 */
export const tryCatchSync = <T>(
  fn: () => T
): Result<T, string> => {
  try {
    const data = fn();
    return Ok(data);
  } catch (error: any) {
    return Err(error.message || 'Unknown error');
  }
};

/**
 * Execute async function with custom error handler
 */
export const tryCatchMap = async <T, E>(
  fn: () => Promise<T>,
  errorMapper: (error: any) => E
): Promise<Result<T, E>> => {
  try {
    const data = await fn();
    return Ok(data);
  } catch (error: any) {
    return Err(errorMapper(error));
  }
};

/**
 * Retry async operation with exponential backoff
 */
export const retry = async <T>(
  fn: () => Promise<T>,
  options: {
    maxAttempts?: number;
    delayMs?: number;
    backoff?: 'exponential' | 'linear';
  } = {}
): Promise<Result<T, string>> => {
  const {
    maxAttempts = 3,
    delayMs = 1000,
    backoff = 'exponential'
  } = options;
  
  let lastError: any;
  
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const data = await fn();
      return Ok(data);
    } catch (error: any) {
      lastError = error;
      
      if (attempt < maxAttempts) {
        const delay = backoff === 'exponential' 
          ? delayMs * Math.pow(2, attempt - 1)
          : delayMs * attempt;
        
        await sleep(delay);
      }
    }
  }
  
  return Err(`Failed after ${maxAttempts} attempts: ${lastError.message}`);
};

/**
 * Sleep utility for retry delays
 */
const sleep = (ms: number): Promise<void> => {
  return new Promise(resolve => setTimeout(resolve, ms));
};

/**
 * Execute multiple async operations in parallel and collect results
 */
export const parallel = async <T>(
  operations: (() => Promise<T>)[]
): Promise<Result<T[], string>> => {
  try {
    const results = await Promise.all(operations.map(op => op()));
    return Ok(results);
  } catch (error: any) {
    return Err(`Parallel execution failed: ${error.message}`);
  }
};

/**
 * Execute async operations in sequence, stopping on first error
 */
export const sequence = async <T>(
  operations: (() => Promise<T>)[]
): Promise<Result<T[], string>> => {
  const results: T[] = [];
  
  for (const operation of operations) {
    try {
      const result = await operation();
      results.push(result);
    } catch (error: any) {
      return Err(`Sequence failed at step ${results.length + 1}: ${error.message}`);
    }
  }
  
  return Ok(results);
};

/**
 * Timeout wrapper for async operations
 */
export const timeout = async <T>(
  fn: () => Promise<T>,
  timeoutMs: number
): Promise<Result<T, string>> => {
  return Promise.race([
    tryCatch(fn),
    sleep(timeoutMs).then(() => 
      Err(`Operation timed out after ${timeoutMs}ms`)
    ) as Promise<Result<T, string>>
  ]);
};

// ===========================================
// USAGE EXAMPLES
// ===========================================

/**
 * Example 1: Safe database query
 * 
 * const result = await tryCatch(() => User.findById(userId));
 * 
 * if (isOk(result)) {
 *   console.log("User found:", result.data);
 * } else {
 *   console.log("Error:", result.error);
 * }
 */

/**
 * Example 2: Retry OpenAI calls
 * 
 * const result = await retry(
 *   () => openai.chat.completions.create({...}),
 *   { maxAttempts: 3, delayMs: 1000, backoff: 'exponential' }
 * );
 */

/**
 * Example 3: Parallel operations
 * 
 * const result = await parallel([
 *   () => User.findById(userId),
 *   () => Trip.find({ userId }),
 *   () => Analytics.getStats(userId)
 * ]);
 * 
 * if (isOk(result)) {
 *   const [user, trips, stats] = result.data;
 * }
 */

/**
 * Example 4: Timeout protection
 * 
 * const result = await timeout(
 *   () => externalApiCall(),
 *   5000  // 5 second timeout
 * );
 */
