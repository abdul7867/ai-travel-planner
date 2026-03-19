import { Trip, ITrip } from '@features/trips/Trip.model';
import { generateEmbedding } from '@shared/services/embedding/embedding.service';
import { generateItinerary, generateSummary } from '@shared/services/itinerary.service';
import { NotFoundError, ValidationError, AuthorizationError } from '@shared/utils/errors';
import logger from '@shared/utils/logger';
import {
  PrivateSearchResult,
  PublicSearchResult,
  CopyTripResponse,
} from './search.types';

// WHY: Minimum score threshold for a "good" vector match
// WHY: Below this, results are too unrelated — better to generate fresh
const MIN_MATCH_SCORE = 0.7;

// WHY: System user email used for on-demand generated trips
const SYSTEM_USER_EMAIL = 'system@ai-travel-planner.com';

/**
 * Search user's own trips (private search)
 * Searches only trips belonging to the current user
 */
export const searchMyTrips = async (
  userId: string,
  query: string,
  limit: number = 5
): Promise<PrivateSearchResult[]> => {
  // Step 1: Convert search query to embedding
  const queryEmbedding = await generateEmbedding(query);

  // Step 2: Vector search with userId filter (private)
  let results: PrivateSearchResult[] = [];
  try {
    results = await Trip.aggregate([
      {
        $vectorSearch: {
          index: 'trip_vector_index', // Must match the index name you created in Atlas
          path: 'embedding', // Field containing embedding vectors (1024 or 1536 dimensions)
          queryVector: queryEmbedding,
          numCandidates: 50, // Accuracy vs speed tradeoff
          limit: limit,
          filter: {
            userId: userId, // CRITICAL: Only search MY trips
          },
        },
      },
      {
        $match: {
          embedding: { $exists: true }, // Only trips with embeddings (has AI content)
        },
      },
      {
        $project: {
          _id: 1,
          destination: 1,
          days: 1,
          userId: 1,
          itinerary: 1,
          itinerarySummary: 1,
          status: 1,
          aiGeneratedCount: 1,
          createdAt: 1,
          score: { $meta: 'vectorSearchScore' }, // Similarity score
        },
      },
    ]);
  } catch (error: any) {
    logger.warn(`⚠️ [Search] Vector search failed (likely cold start). Error: ${error.message}`);
  }

  return results;
};

/**
 * Discover trips from all users (public search) — WITH SMART ON-DEMAND GENERATION
 * 
 * HOW IT WORKS (Hybrid Strategy):
 *   1. Search the Vector DB for existing trips matching the query
 *   2. If good matches exist (score >= 0.7), return them instantly
 *   3. If NO good matches exist, automatically generate a new trip using HuggingFace
 *   4. Save the new trip to the DB (so future searches find it instantly)
 *   5. Return the newly generated trip to the user
 * 
 * WHY: This is the "snowball" effect — every search that misses makes the DB smarter
 */
export const discoverTrips = async (
  query: string,
  limit: number = 10
): Promise<PublicSearchResult[]> => {
  // Step 1: Convert search query to embedding
  const queryEmbedding = await generateEmbedding(query);

  // Step 2: Vector search WITHOUT userId filter (public)
  let results: any[] = [];
  try {
    results = await Trip.aggregate([
      {
        $vectorSearch: {
          index: 'trip_vector_index',
          path: 'embedding',
          queryVector: queryEmbedding,
          numCandidates: 100, // More candidates for broader discovery
          limit: limit,
          filter: {
            status: { $in: ['active', 'completed'] }, // Only show trips with content
          },
        },
      },
      {
        $match: {
          embedding: { $exists: true },
        },
      },
      {
        $project: {
          _id: 1,
          destination: 1,
          days: 1,
          itinerarySummary: 1, // Summary only, not full itinerary
          status: 1,
          createdAt: 1,
          score: { $meta: 'vectorSearchScore' },
          // userId intentionally excluded for privacy
          // itinerary excluded to prevent copying full content
        },
      },
    ]);
  } catch (error: any) {
    // WHY: If the collection is empty, Atlas throws a pipeline error (400)
    // By catching it here, we proceed nicely to the "SLOW PATH" below
    logger.warn(`⚠️ [Discovery] Vector search failed (missing index or empty DB). Error: ${error.message}`);
  }

  // Step 3: Check if we have good matches
  const goodMatches = results.filter((r: any) => r.score >= MIN_MATCH_SCORE);

  if (goodMatches.length > 0) {
    // FAST PATH: Good matches found in the database!
    logger.info(`🎯 [Discovery] Found ${goodMatches.length} strong matches for query: "${query}"`);
    return results;
  }

  // SLOW PATH: No good matches — generate a new trip on-demand
  logger.info(`🔍 [Discovery] No strong matches for "${query}". Generating on-demand...`);

  try {
    const onDemandTrip = await generateOnDemandTrip(query);
    if (onDemandTrip) {
      // Return the newly generated trip along with any weak matches
      const newResult: PublicSearchResult = {
        _id: onDemandTrip._id.toString(),
        destination: onDemandTrip.destination,
        days: onDemandTrip.days,
        itinerarySummary: onDemandTrip.itinerarySummary,
        status: onDemandTrip.status,
        score: 1.0, // WHY: Perfect match — we just generated it for this exact query!
        createdAt: onDemandTrip.createdAt,
      };
      return [newResult, ...results]; // Put generated result first
    }
  } catch (error: any) {
    // WHY: If on-demand generation fails, still return whatever we have
    logger.warn(`⚠️ [Discovery] On-demand generation failed: ${error.message}. Returning existing results.`);
  }

  return results;
};

/**
 * Generate a trip on-demand when no good matches exist in the DB
 * WHY: This is the "Miss" handler of the Hybrid approach
 * WHY: Every time this runs, the DB gets smarter for future searches
 */
async function generateOnDemandTrip(query: string): Promise<ITrip | null> {
  // WHY: Extract a reasonable destination and days from the search query
  const { destination, days } = parseSearchQuery(query);

  // WHY: Get or create the system user to own this trip
  const User = (await import('@features/auth/User.model')).default;
  let systemUser = await User.findOne({ email: SYSTEM_USER_EMAIL });
  if (!systemUser) {
    systemUser = await User.create({
      name: 'Travel AI',
      email: SYSTEM_USER_EMAIL,
      password: `system-${Date.now()}-${Math.random()}`,
    });
  }
  const systemUserId = systemUser._id.toString();

  logger.info(`🤖 [On-Demand] Generating: "${destination}" (${days} days)...`);

  // Generate itinerary using HuggingFace
  const { itinerary } = await generateItinerary(destination, days);

  // Generate summary
  const summary = await generateSummary(destination, days, itinerary);

  // Generate embedding
  const embeddingText = `${destination} ${days} days. ${summary}`;
  const embedding = await generateEmbedding(embeddingText);

  // Save to database (so future searches find it instantly!)
  const trip = new Trip({
    destination,
    days,
    userId: systemUserId,
    itinerary,
    itinerarySummary: summary,
    embedding,
    status: 'active',
    aiGeneratedCount: 1,
    lastAiGeneratedAt: new Date(),
  });

  await trip.save();

  logger.info(`✅ [On-Demand] Generated and saved: "${destination}" (Trip ID: ${trip._id})`);

  return trip;
}

/**
 * Parse a natural language search query into destination + days
 * WHY: The user might say "5 day trip to Tokyo" or "romantic Paris getaway"
 * WHY: We need to extract actionable info for the AI
 */
function parseSearchQuery(query: string): { destination: string; days: number } {
  // Try to extract number of days from the query
  const daysMatch = query.match(/(\d+)\s*(?:day|night)/i);
  const days = daysMatch ? Math.min(parseInt(daysMatch[1], 10), 30) : 4; // Default: 4 days

  // Remove the days part from the query to get the destination
  let destination = query
    .replace(/(\d+)\s*(?:day|night)s?\s*/gi, '') // Remove "5 day" etc.
    .replace(/\b(?:trip|travel|getaway|vacation|holiday|tour)\b/gi, '') // Remove generic words
    .replace(/\b(?:to|in|at|for|with|and)\b/gi, ' ') // Remove prepositions
    .replace(/\s+/g, ' ') // Clean up whitespace
    .trim();

  // If destination is too short or empty after cleanup, use the original query
  if (destination.length < 3) {
    destination = query.trim();
  }

  // Capitalize properly
  destination = destination
    .split(' ')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');

  return { destination, days };
}

/**
 * Copy a trip from discovery (public trips only)
 * Authorization: Must be logged in, trip must be active/completed
 */
export const copyTrip = async (
  tripId: string,
  userId: string
): Promise<CopyTripResponse> => {
  // Step 1: Find the original trip
  const originalTrip = await Trip.findById(tripId);

  if (!originalTrip) {
    throw new NotFoundError('Trip not found');
  }

  // Step 2: Validate trip can be copied
  // Must be active or completed (has AI content)
  if (originalTrip.status === 'draft') {
    throw new ValidationError('Cannot copy draft trips (no content yet)');
  }

  // Step 3: Check if not copying own trip (redundant)
  if (originalTrip.userId.toString() === userId) {
    throw new ValidationError('You already own this trip');
  }

  // Step 4: Must have AI content
  if (!originalTrip.itinerary || !originalTrip.embedding) {
    throw new ValidationError('Trip has no itinerary to copy');
  }

  // Step 5: Create new trip (copy data)
  const copiedTrip = new Trip({
    destination: originalTrip.destination,
    days: originalTrip.days,
    userId: userId, // NEW owner
    itinerary: originalTrip.itinerary,
    itinerarySummary: originalTrip.itinerarySummary,
    embedding: originalTrip.embedding, // REUSE embedding (save API cost!)
    status: 'draft', // User can review before making active
    aiGeneratedCount: 0, // Reset for new owner
    lastAiGeneratedAt: undefined, // Reset
  });

  await copiedTrip.save();

  return {
    originalTrip: {
      _id: originalTrip._id.toString(),
      destination: originalTrip.destination,
    },
    copiedTrip: {
      _id: copiedTrip._id.toString(),
      destination: copiedTrip.destination,
      status: 'draft',
    },
    message: `Trip copied successfully! You can now customize it.`,
  };
};
