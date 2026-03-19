// Itinerary Service — Unified Provider Router
// WHY: Single entry point for ALL itinerary generation
// WHY: Uses ITINERARY_PROVIDER env var to switch between OpenAI (paid) and HuggingFace (free)
// WHY: Mirrors the same provider pattern used in embedding.service.ts

import { env } from '../config/env'
import { generateItinerary as generateItineraryOpenAI } from './openai.service'
import { generateItineraryHF, generateSummaryHF } from './huggingface.service'
import logger from '../utils/logger'

// WHY: Supported providers for text generation
type ItineraryProviderType = 'openai' | 'huggingface'

// WHY: Read from env — defaults to 'huggingface' (FREE!)
const providerType: ItineraryProviderType =
  (env.ITINERARY_PROVIDER as ItineraryProviderType) || 'huggingface'

// Log at startup so we know which AI brain is active
logger.info(`🧠 Itinerary provider: ${providerType}`)

/**
 * Generate itinerary using the configured provider
 * DROP-IN REPLACEMENT — same signature as the old OpenAI-only function
 */
export const generateItinerary = async (
  destination: string,
  days: number
): Promise<{ itinerary: string; tokensUsed: number }> => {
  switch (providerType) {
    case 'openai':
      if (!env.OPENAI_API_KEY) {
        throw new Error(
          'OPENAI_API_KEY is required when ITINERARY_PROVIDER=openai. ' +
          'Set ITINERARY_PROVIDER=huggingface for free generation.'
        )
      }
      return generateItineraryOpenAI(destination, days)

    case 'huggingface':
      return generateItineraryHF(destination, days)

    default:
      throw new Error(`Unknown ITINERARY_PROVIDER: ${providerType}`)
  }
}

/**
 * Generate a short, search-friendly summary of the itinerary
 * WHY: Summaries are embedded into vectors for semantic search
 * WHY: A good summary = better vector search matches
 */
export const generateSummary = async (
  destination: string,
  days: number,
  itinerary: string
): Promise<string> => {
  switch (providerType) {
    case 'huggingface':
      return generateSummaryHF(destination, days, itinerary)

    case 'openai':
    default:
      // WHY: For OpenAI, we use the simple extraction method
      // WHY: Saves an extra API call ($) since GPT-4 itineraries are already well-structured
      return extractSimpleSummary(destination, days, itinerary)
  }
}

/**
 * Simple summary extraction (no AI call needed)
 * WHY: Works for any provider as a cheap fallback
 */
function extractSimpleSummary(destination: string, days: number, itinerary: string): string {
  let summary = itinerary.substring(0, 300)
  const lastPeriod = summary.lastIndexOf('.')
  if (lastPeriod > 100) {
    summary = summary.substring(0, lastPeriod + 1)
  }
  if (itinerary.length > summary.length) {
    summary += '...'
  }
  return summary.trim()
}

/**
 * Get the current provider name (for logging)
 */
export const getItineraryProviderName = (): string => providerType
