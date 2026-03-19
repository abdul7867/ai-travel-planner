import { Trip, ITrip } from './Trip.model';
import { CreateTripInput, UpdateTripInput, GenerateItineraryResult } from './trip.types';
import { NotFoundError, AuthorizationError, RateLimitError } from '@shared/utils/errors';
import { generateItinerary, generateSummary } from '@shared/services/itinerary.service';
import { generateEmbedding } from '@shared/services/embedding/embedding.service';

/**
 * Create a new trip (draft status by default)
 */
export const createTrip = async (
  userId: string,
  input: CreateTripInput
): Promise<ITrip> => {
  const trip = new Trip({
    destination: input.destination,
    days: input.days,
    userId,
    status: 'draft', // No AI content yet
  });

  await trip.save();
  return trip;
};

/**
 * Get all trips for a user (newest first)
 */
export const getUserTrips = async (userId: string): Promise<ITrip[]> => {
  const trips = await Trip.find({ userId }).sort({ createdAt: -1 });
  return trips;
};

/**
 * Get a single trip by ID (with ownership check)
 */
export const getTripById = async (tripId: string, userId: string): Promise<ITrip> => {
  const trip = await Trip.findById(tripId);

  if (!trip) {
    throw new NotFoundError('Trip not found');
  }

  // Authorization: Check ownership
  if (trip.userId.toString() !== userId) {
    throw new AuthorizationError('You do not have permission to access this trip');
  }

  return trip;
};

/**
 * Update a trip (only basic fields, not AI content)
 */
export const updateTrip = async (
  tripId: string,
  userId: string,
  updates: UpdateTripInput
): Promise<ITrip> => {
  const trip = await getTripById(tripId, userId); // Validates ownership

  // Update allowed fields
  if (updates.destination !== undefined) trip.destination = updates.destination;
  if (updates.days !== undefined) trip.days = updates.days;
  if (updates.status !== undefined) trip.status = updates.status;

  await trip.save();
  return trip;
};

/**
 * Delete a trip
 */
export const deleteTrip = async (tripId: string, userId: string): Promise<void> => {
  const trip = await getTripById(tripId, userId); // Validates ownership
  await trip.deleteOne();
};

/**
 * Generate AI itinerary for a trip (with rate limiting)
 */
export const generateTripItinerary = async (
  tripId: string,
  userId: string
): Promise<GenerateItineraryResult> => {
  // Step 1: Get trip and validate ownership
  const trip = await getTripById(tripId, userId);

  // Step 2: Check if AI generation is allowed (rate limits)
  const canGenerate = trip.canGenerateAi();
  if (!canGenerate.allowed) {
    throw new RateLimitError(canGenerate.reason!);
  }

  // Step 3: Generate itinerary using the configured provider (HuggingFace or OpenAI)
  const itineraryData = await generateItinerary(trip.destination, trip.days);

  // Step 4: Generate a search-friendly summary
  const summary = await generateSummary(trip.destination, trip.days, itineraryData.itinerary);

  // Step 5: Generate embedding from summary text (for Vector Search)
  // WHY: We embed the SUMMARY, not the full itinerary
  // WHY: Summaries capture the "vibe" more cleanly for better search matches
  const embeddingText = `${trip.destination} ${trip.days} days. ${summary}`;
  const embedding = await generateEmbedding(embeddingText);

  // Step 6: Update trip with AI data
  trip.itinerary = itineraryData.itinerary;
  trip.itinerarySummary = summary;
  trip.embedding = embedding;
  trip.aiGeneratedCount += 1;
  trip.lastAiGeneratedAt = new Date();
  trip.status = 'active'; // Now has AI content

  await trip.save();

  return {
    trip,
    tokensUsed: itineraryData.tokensUsed,
  };
};

/**
 * Helper: Extract summary from itinerary (first 300 chars)
 */
function extractSummary(itinerary: string): string {
  // Take first 300 characters
  let summary = itinerary.substring(0, 300);

  // Find last complete sentence
  const lastPeriod = summary.lastIndexOf('.');
  if (lastPeriod > 100) {
    // Only trim if we have at least 100 chars
    summary = summary.substring(0, lastPeriod + 1);
  }

  // Add ellipsis if truncated
  if (itinerary.length > summary.length) {
    summary += '...';
  }

  return summary.trim();
}
