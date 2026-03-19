// Refactored Trip Service - Using Advanced TypeScript Patterns
// COMPARE: This is the NEW version using Result pattern, type guards, etc.

import { Trip, ITrip } from './Trip.model';
import { CreateTripInput, UpdateTripInput, GenerateItineraryResult } from './trip.types';
import { generateItinerary } from '@shared/services/openai.service';
import { generateEmbedding } from '@shared/services/embedding/embedding.service';

// Import new patterns
import {
  Result,
  Ok,
  Err,
  isOk,
  isErr,
  isDefined,
  isTripOwner,
  validateObjectId,
  validateStringLength,
  validateNumberRange,
  validateObject,
  tryCatch,
  retry
} from '../../shared';

/**
 * Create a new trip (draft status by default)
 * 
 * PATTERN: Result instead of throwing
 * BENEFIT: Caller must handle errors explicitly
 */
export const createTrip = async (
  userId: string,
  input: CreateTripInput
): Promise<Result<ITrip, string>> => {
  // Validate input using validation helpers
  const validation = validateObject({
    destination: validateStringLength(
      input.destination,
      'Destination',
      { min: 2, max: 100 }
    ),
    days: validateNumberRange(
      input.days,
      'Days',
      { min: 1, max: 30 }
    )
  });

  if (isErr(validation)) {
    return Err(validation.error.join(', '));
  }

  const { destination, days } = validation.data;

  // Use tryCatch for database operations
  const result = await tryCatch(async () => {
    const trip = new Trip({
      destination,
      days,
      userId,
      status: 'draft',
    });
    await trip.save();
    return trip;
  });

  return result;
};

/**
 * Get all trips for a user (newest first)
 * 
 * PATTERN: Result with empty array as success case
 */
export const getUserTrips = async (
  userId: string
): Promise<Result<ITrip[], string>> => {
  const result = await tryCatch(async () => {
    return Trip.find({ userId }).sort({ createdAt: -1 });
  });

  return result;
};

/**
 * Get a single trip by ID (with ownership check)
 * 
 * PATTERNS:
 * - validateObjectId for MongoDB ID validation
 * - isDefined for null checking
 * - isTripOwner for ownership verification
 */
export const getTripById = async (
  tripId: string,
  userId: string
): Promise<Result<ITrip, string>> => {
  // Validate input
  const idValidation = validateObjectId(tripId, 'Trip ID');
  if (isErr(idValidation)) {
    return idValidation;
  }

  // Find trip
  const tripResult = await tryCatch(async () => {
    return Trip.findById(tripId);
  });

  if (isErr(tripResult)) {
    return Err(`Database error: ${tripResult.error}`);
  }

  const trip = tripResult.data;

  // Check if trip exists (using type guard)
  if (!isDefined(trip)) {
    return Err('Trip not found');
  }

  // Check ownership (using type guard)
  if (!isTripOwner(trip, userId)) {
    return Err('You do not have permission to access this trip');
  }

  return Ok(trip);
};

/**
 * Update a trip (only basic fields, not AI content)
 * 
 * PATTERN: Compose operations with Result
 */
export const updateTrip = async (
  tripId: string,
  userId: string,
  updates: UpdateTripInput
): Promise<Result<ITrip, string>> => {
  // Get trip with ownership validation
  const tripResult = await getTripById(tripId, userId);
  if (isErr(tripResult)) {
    return tripResult; // Forward the error
  }

  const trip = tripResult.data;

  // Validate updates if provided
  if (updates.destination !== undefined) {
    const validation = validateStringLength(
      updates.destination,
      'Destination',
      { min: 2, max: 100 }
    );
    if (isErr(validation)) {
      return validation;
    }
    trip.destination = validation.data;
  }

  if (updates.days !== undefined) {
    const validation = validateNumberRange(
      updates.days,
      'Days',
      { min: 1, max: 30 }
    );
    if (isErr(validation)) {
      return validation;
    }
    trip.days = validation.data;
  }

  if (updates.status !== undefined) {
    trip.status = updates.status;
  }

  // Save changes
  const saveResult = await tryCatch(async () => {
    await trip.save();
    return trip;
  });

  return saveResult;
};

/**
 * Delete a trip
 * 
 * PATTERN: Result<void> for operations that don't return data
 */
export const deleteTrip = async (
  tripId: string,
  userId: string
): Promise<Result<void, string>> => {
  // Get trip with ownership validation
  const tripResult = await getTripById(tripId, userId);
  if (isErr(tripResult)) {
    return tripResult;
  }

  const trip = tripResult.data;

  // Delete trip
  const deleteResult = await tryCatch(async () => {
    await trip.deleteOne();
  });

  if (isErr(deleteResult)) {
    return Err(`Failed to delete trip: ${deleteResult.error}`);
  }

  return Ok(undefined);
};

/**
 * Generate AI itinerary for a trip (with rate limiting)
 * 
 * PATTERNS:
 * - Result for error handling
 * - retry for OpenAI calls (handles timeouts/rate limits)
 * - Explicit error messages
 */
export const generateTripItinerary = async (
  tripId: string,
  userId: string
): Promise<Result<GenerateItineraryResult, string>> => {
  // Step 1: Get trip and validate ownership
  const tripResult = await getTripById(tripId, userId);
  if (isErr(tripResult)) {
    return tripResult;
  }

  const trip = tripResult.data;

  // Step 2: Check if AI generation is allowed (rate limits)
  const canGenerate = trip.canGenerateAi();
  if (!canGenerate.allowed) {
    return Err(canGenerate.reason || 'AI generation not allowed');
  }

  // Step 3: Generate itinerary using OpenAI with retry logic
  const itineraryResult = await retry(
    () => generateItinerary(trip.destination, trip.days),
    {
      maxAttempts: 3,
      delayMs: 1000,
      backoff: 'exponential'
    }
  );

  if (isErr(itineraryResult)) {
    return Err(`Failed to generate itinerary: ${itineraryResult.error}`);
  }

  const itineraryData = itineraryResult.data;

  // Step 4: Generate embedding from itinerary text with retry
  const embeddingResult = await retry(
    () => generateEmbedding(itineraryData.itinerary),
    {
      maxAttempts: 3,
      delayMs: 1000,
      backoff: 'exponential'
    }
  );

  if (isErr(embeddingResult)) {
    return Err(`Failed to generate embedding: ${embeddingResult.error}`);
  }

  const embedding = embeddingResult.data;

  // Step 5: Extract summary
  const summary = extractSummary(itineraryData.itinerary);

  // Step 6: Update trip with AI data
  trip.itinerary = itineraryData.itinerary;
  trip.itinerarySummary = summary;
  trip.embedding = embedding;
  trip.aiGeneratedCount += 1;
  trip.lastAiGeneratedAt = new Date();
  trip.status = 'active';

  const saveResult = await tryCatch(async () => {
    await trip.save();
    return {
      trip,
      tokensUsed: itineraryData.tokensUsed,
    };
  });

  return saveResult;
};

/**
 * Helper: Extract summary from itinerary (first 300 chars)
 * 
 * PATTERN: Pure function (no side effects, no async)
 */
function extractSummary(itinerary: string): string {
  let summary = itinerary.substring(0, 300);

  const lastPeriod = summary.lastIndexOf('.');
  if (lastPeriod > 100) {
    summary = summary.substring(0, lastPeriod + 1);
  }

  if (itinerary.length > summary.length) {
    summary += '...';
  }

  return summary.trim();
}
