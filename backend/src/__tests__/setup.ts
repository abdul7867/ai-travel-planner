// Global test setup file
// Runs before all tests

// Set test environment variables
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-jwt-secret-key-for-testing-only';
process.env.OPENAI_API_KEY = 'test-openai-key';
import dotenv from 'dotenv';
dotenv.config();

process.env.MONGODB_URI = 'mongodb+srv://abdulrehman100066_db_user:s8r2U0e6kPo0hCQ0@travel-planner.lzsl4og.mongodb.net/ai-travel-test?appName=travel-planner';

// Mock console methods to reduce test output noise
global.console = {
  ...console,
  // Keep error and warn for debugging
  error: jest.fn(),
  warn: jest.fn(),
  // Suppress log, debug, info in tests
  log: jest.fn(),
  debug: jest.fn(),
  info: jest.fn(),
};

// Increase timeout for integration tests
jest.setTimeout(10000); // 10 seconds

// Mock Bull queue to prevent Redis connection timeouts during tests
jest.mock('bull', () => {
  return jest.fn().mockImplementation(() => ({
    add: jest.fn(),
    process: jest.fn(),
    on: jest.fn(),
    close: jest.fn(),
  }));
});
