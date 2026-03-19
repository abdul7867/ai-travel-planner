// Bull Queue Configuration
// WHY: Manages background jobs with Redis

import Bull from 'bull';
import { env } from './env';

// Connection options for Redis
const redisConfig = {
  host: env.REDIS_HOST || 'localhost',
  port: env.REDIS_PORT || 6379,
  password: env.REDIS_PASSWORD,
  // WHY: maxRetriesPerRequest prevents infinite retries
  maxRetriesPerRequest: 3,
};

// ==========================================
// JOB QUEUES
// ==========================================

/**
 * AI Itinerary Generation Queue
 * WHY: OpenAI calls take 5-10 seconds - too slow for HTTP request/response
 */
export const itineraryQueue = new Bull('itinerary-generation', {
  redis: redisConfig,
  defaultJobOptions: {
    attempts: 3, // Retry up to 3 times if job fails
    backoff: {
      type: 'exponential', // Wait 1s, 2s, 4s between retries
      delay: 1000,
    },
    removeOnComplete: 100, // Keep last 100 successful jobs for debugging
    removeOnFail: 200, // Keep last 200 failed jobs for analysis
  },
});

/**
 * Email Queue
 * WHY: Sending emails is slow - don't make users wait
 */
export const emailQueue = new Bull('email-sending', {
  redis: redisConfig,
  defaultJobOptions: {
    attempts: 5, // Emails are important - retry more
    backoff: {
      type: 'exponential',
      delay: 2000, // Start with 2s delay
    },
    removeOnComplete: 50,
    removeOnFail: 100,
  },
});

// ==========================================
// QUEUE EVENTS (Monitoring & Logging)
// ==========================================

// Itinerary Queue Events
itineraryQueue.on('completed', (job, result) => {
  console.log(`✅ Job ${job.id} completed:`, result);
});

itineraryQueue.on('failed', (job, err) => {
  console.error(`❌ Job ${job?.id} failed:`, err.message);
});

itineraryQueue.on('error', (error) => {
  console.error('🔥 Itinerary Queue Error:', error);
});

// Email Queue Events
emailQueue.on('completed', (job) => {
  console.log(`📧 Email sent: Job ${job.id}`);
});

emailQueue.on('failed', (job, err) => {
  console.error(`📧 Email failed: Job ${job?.id}`, err.message);
});

// ==========================================
// GRACEFUL SHUTDOWN
// ==========================================

// WHY: Close queues gracefully when server shuts down
process.on('SIGTERM', async () => {
  console.log('🛑 Closing job queues...');
  await itineraryQueue.close();
  await emailQueue.close();
  console.log('✅ Job queues closed');
});

export default {
  itineraryQueue,
  emailQueue,
};
