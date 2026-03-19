// Environment Variable Helpers
// WHY: Type-safe access to environment variables with validation

/**
 * Get required environment variable
 * Throws if missing (fail fast at startup)
 */
export const requireEnv = (key: string): string => {
  const value = process.env[key];
  
  if (!value || value.trim() === '') {
    throw new Error(
      `❌ Required environment variable ${key} is missing!\n` +
      `   Check your .env file and make sure ${key} is defined.`
    );
  }
  
  return value;
};

/**
 * Get optional environment variable with default
 */
export const getEnv = (key: string, defaultValue: string): string => {
  return process.env[key] || defaultValue;
};

/**
 * Get environment variable as number
 */
export const getEnvAsNumber = (key: string, defaultValue: number): number => {
  const value = process.env[key];
  
  if (!value) return defaultValue;
  
  const parsed = parseInt(value, 10);
  
  if (isNaN(parsed)) {
    console.warn(`⚠️  ${key} is not a valid number, using default: ${defaultValue}`);
    return defaultValue;
  }
  
  return parsed;
};

/**
 * Get required environment variable as number
 */
export const requireEnvAsNumber = (key: string): number => {
  const value = requireEnv(key);
  const parsed = parseInt(value, 10);
  
  if (isNaN(parsed)) {
    throw new Error(`${key} must be a valid number, got: ${value}`);
  }
  
  return parsed;
};

/**
 * Get environment variable as boolean
 */
export const getEnvAsBoolean = (key: string, defaultValue: boolean): boolean => {
  const value = process.env[key];
  
  if (!value) return defaultValue;
  
  return value.toLowerCase() === 'true';
};

/**
 * Get environment variable as array (comma-separated)
 */
export const getEnvAsArray = (key: string, defaultValue: string[] = []): string[] => {
  const value = process.env[key];
  
  if (!value) return defaultValue;
  
  return value.split(',').map(item => item.trim()).filter(Boolean);
};

/**
 * Validate all required environment variables at startup
 */
export const validateEnv = (requiredKeys: string[]): void => {
  const missing: string[] = [];
  
  for (const key of requiredKeys) {
    if (!process.env[key]) {
      missing.push(key);
    }
  }
  
  if (missing.length > 0) {
    throw new Error(
      `❌ Missing required environment variables:\n` +
      missing.map(key => `   - ${key}`).join('\n') +
      `\n\n💡 Add these to your .env file`
    );
  }
  
  console.log('✅ All required environment variables are set');
};

// ===========================================
// TYPE-SAFE CONFIG OBJECT
// ===========================================

/**
 * Centralized, type-safe configuration
 * Load once at startup, use everywhere
 */
export const config = {
  // Server
  port: getEnvAsNumber('PORT', 5000),
  nodeEnv: getEnv('NODE_ENV', 'development'),
  
  // Database
  mongoUri: requireEnv('MONGO_URI'),
  
  // JWT
  jwtSecret: requireEnv('JWT_SECRET'),
  jwtExpire: getEnv('JWT_EXPIRE', '7d'),
  
  // OpenAI
  openaiApiKey: requireEnv('OPENAI_API_KEY'),
  
  // Redis
  redisHost: getEnv('REDIS_HOST', 'localhost'),
  redisPort: getEnvAsNumber('REDIS_PORT', 6379),
  redisPassword: getEnv('REDIS_PASSWORD', ''),
  
  // CORS
  corsOrigin: getEnvAsArray('CORS_ORIGIN', ['http://localhost:3000']),
  
  // Rate Limiting
  rateLimitWindow: getEnvAsNumber('RATE_LIMIT_WINDOW', 15 * 60 * 1000), // 15 min
  rateLimitMax: getEnvAsNumber('RATE_LIMIT_MAX', 100),
  
  // Features
  enableSwagger: getEnvAsBoolean('ENABLE_SWAGGER', true),
  enableLogging: getEnvAsBoolean('ENABLE_LOGGING', true),
} as const;

// Export type for use in other modules
export type Config = typeof config;

// ===========================================
// USAGE EXAMPLES
// ===========================================

/**
 * Example 1: Use in database connection
 * 
 * import { config } from '@shared/utils/env';
 * 
 * mongoose.connect(config.mongoUri);
 * // TypeScript knows config.mongoUri is string
 */

/**
 * Example 2: Validate at startup
 * 
 * import { validateEnv } from '@shared/utils/env';
 * 
 * validateEnv([
 *   'MONGO_URI',
 *   'JWT_SECRET',
 *   'OPENAI_API_KEY'
 * ]);
 */

/**
 * Example 3: Get optional config
 * 
 * import { getEnv } from '@shared/utils/env';
 * 
 * const apiUrl = getEnv('API_URL', 'http://localhost:5000');
 */

/**
 * Example 4: Type-safe access everywhere
 * 
 * if (config.nodeEnv === 'production') {
 *   // Production-only code
 * }
 */
