import winston from 'winston';
import path from 'path';
import { env } from '../config/env';

// WHY: Winston for production-grade logging
// WHY: Structured logs (JSON), multiple outputs (console + file), log levels

/**
 * Custom log format with colors for console
 */
const consoleFormat = winston.format.combine(
  winston.format.colorize(),
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.printf(({ level, message, timestamp, ...meta }: any) => {
    let logMessage = `${timestamp} [${level}] ${message}`;
    if (Object.keys(meta).length > 0) {
      logMessage += ` ${JSON.stringify(meta)}`;
    }
    return logMessage;
  })
);

/**
 * JSON format for file logging (easier to parse/analyze)
 */
const fileFormat = winston.format.combine(
  winston.format.timestamp(),
  winston.format.errors({ stack: true }), // Include stack traces
  winston.format.json()
);

/**
 * Create Winston logger instance
 */
const logger = winston.createLogger({
  level: env.NODE_ENV === 'production' ? 'info' : 'debug',
  // WHY: Production logs less (info+), development logs everything (debug+)
  
  defaultMeta: {
    service: 'ai-travel-planner',
    environment: env.NODE_ENV,
  },

  transports: [
    // Console output (always enabled)
    new winston.transports.Console({
      format: consoleFormat,
    }),

    // Error logs file (only errors)
    new winston.transports.File({
      filename: path.join('logs', 'error.log'),
      level: 'error',
      format: fileFormat,
      maxsize: 5242880, // 5MB
      maxFiles: 5, // Keep last 5 files
    }),

    // Combined logs file (all levels)
    new winston.transports.File({
      filename: path.join('logs', 'combined.log'),
      format: fileFormat,
      maxsize: 5242880, // 5MB
      maxFiles: 5,
    }),
  ],

  // Don't exit on error
  exitOnError: false,
});

/**
 * Stream for Morgan (HTTP request logging)
 */
export const morganStream = {
  write: (message: string) => {
    logger.info(message.trim());
  },
};

export default logger;
