// Background Job Processors
// WHY: Handle long-running tasks asynchronously
// WHY: Includes local memory fallback for Windows environments missing Redis

import { Job } from 'bull';
import { itineraryQueue, emailQueue } from '../config/queue';
import { Trip } from '../../features/trips/Trip.model';
import User from '../../features/auth/User.model';
import { generateItinerary, generateSummary } from '../services/itinerary.service';
import { generateEmbedding } from '../services/embedding/embedding.service';
import { invalidateTripCache } from '../utils/cache';
import logger from '../utils/logger';
import { env } from '../config/env';

// ==========================================
// JOB DATA TYPES
// ==========================================

interface ItineraryJobData {
  tripId: string;
  userId: string;
}

interface EmailJobData {
  to: string;
  subject: string;
  body: string;
}

// Local mock queue for development without Redis
const localJobs = new Map<string, any>();

// ==========================================
// CORE ITINERARY LOGIC 
// ==========================================
// WHY: Abstracted from Bull to support local execution without Redis
async function processItineraryGeneration(
  tripId: string,
  userId: string,
  onProgress: (progress: number) => Promise<void> | void
) {
  // Step 1: Get the trip
  const trip = await Trip.findById(tripId);

  if (!trip) {
    throw new Error(`Trip ${tripId} not found`);
  }

  // Step 2: Verify ownership
  if (trip.userId.toString() !== userId) {
    throw new Error(`User ${userId} does not own trip ${tripId}`);
  }

  // Step 3: Check rate limits
  const canGenerate = trip.canGenerateAi();
  if (!canGenerate.allowed) {
    throw new Error(canGenerate.reason || 'AI generation limit reached');
  }

  await onProgress(10);

  // Step 4: Hybrid Strategy - Check Vector DB first!
  logger.info(`🔍 Checking Vector DB for similar trips to ${trip.destination}...`);
  const searchEmbedding = await generateEmbedding(`${trip.destination} ${trip.days} days`);

  let similarTrips: any[] = [];
  try {
    similarTrips = await Trip.aggregate([
      {
        $vectorSearch: {
          index: 'trip_vector_index',
          path: 'embedding',
          queryVector: searchEmbedding,
          numCandidates: 20,
          limit: 3,
          filter: {
            status: { $in: ['active', 'completed'] },
          },
        },
      },
      {
        $match: {
          embedding: { $exists: true },
          itinerary: { $exists: true },
        },
      },
      {
        $project: {
          itinerary: 1,
          itinerarySummary: 1,
          embedding: 1,
          score: { $meta: 'vectorSearchScore' },
        },
      },
    ]);
  } catch (error: any) {
    logger.warn(`⚠️ Vector search failed: ${error.message}`);
  }

  const goodMatch = similarTrips.find((t: any) => t.score >= 0.7 && t.itinerary && t.embedding);

  let finalItinerary, finalSummary, finalEmbedding;

  if (goodMatch) {
    logger.info(`🎯 [Vector Check] Found strong match (Score: ${goodMatch.score}). Copying itinerary instantly!`);
    finalItinerary = goodMatch.itinerary;
    finalSummary = goodMatch.itinerarySummary;
    finalEmbedding = goodMatch.embedding;
    await onProgress(90);
  } else {
    // Step 5: Fallback to Generating (HuggingFace/OpenAI)
    logger.info(`🤖 No strong match. Calling AI provider for trip ${tripId}...`);
    const { itinerary } = await generateItinerary(
      trip.destination,
      trip.days
    );
    await onProgress(50);

    logger.info(`📝 Generating summary for trip ${tripId}...`);
    const summary = await generateSummary(trip.destination, trip.days, itinerary);
    await onProgress(70);

    logger.info(`🧮 Generating embedding for trip ${tripId}...`);
    const embeddingText = `${trip.destination} ${trip.days} days. ${summary}`;
    const embedding = await generateEmbedding(embeddingText);
    await onProgress(90);

    finalItinerary = itinerary;
    finalSummary = summary;
    finalEmbedding = embedding;
  }

  // Step 6: Save to database
  trip.itinerary = finalItinerary;
  trip.itinerarySummary = finalSummary;
  trip.embedding = finalEmbedding;
  trip.aiGeneratedCount += 1;
  trip.lastAiGeneratedAt = new Date();
  trip.status = 'active';

  await trip.save();

  // Step 6.5: Invalidate the cache for this trip so frontend gets fresh data
  await invalidateTripCache(tripId.toString(), userId);

  // Step 7: Send email notification
  const user = await User.findById(userId);
  if (user) {
    const subject = `Your itinerary for ${trip.destination} is ready!`;
    const body = `Hi ${user.name}! Your ${trip.days}-day trip to ${trip.destination} has been generated. View it now!`;
    await queueEmail(user.email, subject, body);
    logger.info(`📧 Queued notification email to ${user.email}`);
  }

  await onProgress(100);

  logger.info(`✅ Itinerary processed for trip ${tripId}`);

  return {
    tripId: trip._id,
    success: true,
    message: 'Itinerary generated successfully',
  };
}

// ==========================================
// BULL QUEUE PROCESSORS
// ==========================================

itineraryQueue.process(async (job: Job<ItineraryJobData>) => {
  const { tripId, userId } = job.data;
  logger.info(`🚀 Processing itinerary bull job ${job.id} for trip ${tripId}`);

  try {
    return await processItineraryGeneration(tripId, userId, (p) => job.progress(p));
  } catch (error: any) {
    logger.error(`❌ Itinerary job ${job.id} failed:`, error);
    throw error;
  }
});

emailQueue.process(async (job: Job<EmailJobData>) => {
  const { to, subject } = job.data;
  logger.info(`📧 Processing email job ${job.id} to ${to}: ${subject}`);
  try {
    await new Promise(resolve => setTimeout(resolve, 1000));
    logger.info(`✅ Email sent to ${to}`);
    return { to, success: true };
  } catch (error: any) {
    logger.error(`❌ Email job ${job.id} failed:`, error);
    throw error;
  }
});

// ==========================================
// JOB CREATION HELPERS
// ==========================================

export const queueItineraryGeneration = async (
  tripId: string,
  userId: string
): Promise<{ id: string | number }> => {
  // WHY: Local fallback for development without Redis (Windows users)
  if (env.NODE_ENV === 'development') {
    logger.info(`🛠️ [Local Queue] Processing inline without Redis`);
    const jobId = `local-${Date.now()}`;

    // Store local state
    const jobState = {
      id: jobId,
      data: { tripId, userId },
      state: 'waiting',
      progress: 0,
    } as any;
    localJobs.set(jobId, jobState);

    // Process asynchronously without blocking HTTP
    setTimeout(async () => {
      jobState.state = 'active';
      try {
        jobState.returnvalue = await processItineraryGeneration(tripId, userId, (p) => {
          jobState.progress = p;
        });
        jobState.state = 'completed';
        jobState.progress = 100;
        logger.info(`🛠️ [Local Queue] Job ${jobId} completed`);
      } catch (err: any) {
        jobState.state = 'failed';
        jobState.failedReason = err.message;
        logger.error(`❌ [Local Queue] Job ${jobId} failed: ${err.message}`);
      }
    }, 100);

    return { id: jobId };
  }

  // PRODUCTION: Queue into Bull Redis
  const job = await itineraryQueue.add(
    { tripId, userId },
    { priority: 1 }
  );

  logger.info(`📝 Queued itinerary job ${job.id} for trip ${tripId}`);
  return { id: job.id };
};

export const queueEmail = async (
  to: string,
  subject: string,
  body: string
): Promise<{ id: string | number }> => {
  if (env.NODE_ENV === 'development') {
    const jobId = `local-email-${Date.now()}`;
    setTimeout(() => logger.info(`✉️ [Local Mock] Email sent to ${to}: ${subject}`), 500);
    return { id: jobId };
  }
  const job = await emailQueue.add({ to, subject, body });
  logger.info(`📝 Queued email job ${job.id} to ${to}`);
  return { id: job.id };
};

export const getJobStatus = async (jobId: string) => {
  if (jobId.startsWith('local-')) {
    const localJob = localJobs.get(jobId);
    if (!localJob) return null;
    return {
      id: localJob.id,
      state: localJob.state,
      progress: localJob.progress,
      data: localJob.data,
      result: localJob.returnvalue,
      failedReason: localJob.failedReason,
      attemptsMade: 1,
    };
  }

  const job = await itineraryQueue.getJob(jobId);
  if (!job) return null;

  const state = await job.getState();
  const progress = job.progress();

  return {
    id: job.id,
    state,
    progress,
    data: job.data,
    result: job.returnvalue,
    failedReason: job.failedReason,
    attemptsMade: job.attemptsMade,
  };
};

export default {
  queueItineraryGeneration,
  queueEmail,
  getJobStatus,
};
