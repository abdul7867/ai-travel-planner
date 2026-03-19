// Result Pattern for Better Error Handling
// WHY: Avoid throwing exceptions for expected failures

/**
 * Result Type - Represents success or failure
 * 
 * Instead of:
 *   throw new Error("Not found")  // Crashes the flow
 * 
 * Use:
 *   return Err("Not found")        // Returns error info
 */
export type Result<T, E = string> =
  | { success: true; data: T }
  | { success: false; error: E };

/**
 * Create a successful result
 */
export const Ok = <T>(data: T): Result<T, never> => ({
  success: true,
  data,
});

/**
 * Create a failed result
 */
export const Err = <E = string>(error: E): Result<never, E> => ({
  success: false,
  error,
});

/**
 * Type guard to check if result is success
 */
export const isOk = <T, E>(result: Result<T, E>): result is { success: true; data: T } => {
  return result.success === true;
};

/**
 * Type guard to check if result is error
 */
export const isErr = <T, E>(result: Result<T, E>): result is { success: false; error: E } => {
  return result.success === false;
};

/**
 * Unwrap result or throw if error
 * Use only when you're SURE it's Ok
 */
export const unwrap = <T, E>(result: Result<T, E>): T => {
  if (isOk(result)) {
    return result.data;
  }
  throw new Error(`Unwrap failed: ${result.error}`);
};

/**
 * Get value or default if error
 */
export const unwrapOr = <T, E>(result: Result<T, E>, defaultValue: T): T => {
  return isOk(result) ? result.data : defaultValue;
};

/**
 * Transform the success value
 */
export const map = <T, U, E>(
  result: Result<T, E>,
  fn: (data: T) => U
): Result<U, E> => {
  return isOk(result) ? Ok(fn(result.data)) : result;
};

/**
 * Transform the error value
 */
export const mapErr = <T, E, F>(
  result: Result<T, E>,
  fn: (error: E) => F
): Result<T, F> => {
  return isErr(result) ? Err(fn(result.error)) : result;
};

// ===========================================
// USAGE EXAMPLES
// ===========================================

/**
 * Example 1: Database query
 * 
 * Before (throwing):
 *   const user = await User.findById(id);
 *   if (!user) throw new Error("Not found");
 *   return user;
 * 
 * After (Result pattern):
 *   const user = await User.findById(id);
 *   if (!user) return Err("User not found");
 *   return Ok(user);
 */

/**
 * Example 2: Validation
 * 
 * function validateAge(age: number): Result<number> {
 *   if (age < 0) return Err("Age cannot be negative");
 *   if (age > 150) return Err("Age too high");
 *   return Ok(age);
 * }
 * 
 * const result = validateAge(25);
 * if (isOk(result)) {
 *   console.log("Valid age:", result.data);
 * } else {
 *   console.log("Invalid:", result.error);
 * }
 */

/**
 * Example 3: Chaining operations
 * 
 * const result = validateAge(25);
 * const doubled = map(result, age => age * 2);
 * const final = unwrapOr(doubled, 0);
 */
