// HuggingFace Text Generation Service
// WHY: FREE alternative to OpenAI GPT-4 for generating travel itineraries
// WHY: Uses Mistral-7B-Instruct — one of the best free open-source models
// WHY: Combined with our existing HuggingFace embedding provider, this makes
//      the ENTIRE AI pipeline free (no OpenAI key needed at all!)

import { HfInference } from '@huggingface/inference'
import { env } from '../config/env'
import logger from '../utils/logger'

// WHY: Meta-Llama-3-8B-Instruct is a highly capable, very updated model (recent knowledge base).
// WHY: Works extremely well on Hugging Face's free tier with Chat Completion.
const TEXT_GENERATION_MODEL = 'meta-llama/Meta-Llama-3-8B-Instruct'

// Singleton client (reuse across all requests)
const hf = new HfInference(env.HUGGINGFACE_API_TOKEN || undefined)

/**
 * Generate AI itinerary using HuggingFace (FREE!)
 * DROP-IN REPLACEMENT for OpenAI's generateItinerary()
 * Returns: { itinerary: string, tokensUsed: number }
 */
export const generateItineraryHF = async (
  destination: string,
  days: number
): Promise<{ itinerary: string; tokensUsed: number }> => {
  logger.info(`🤖 [HuggingFace] Generating ${days}-day itinerary for ${destination}...`)

  const prompt = buildItineraryPrompt(destination, days)

  try {
    const response = await hf.chatCompletion({
      model: TEXT_GENERATION_MODEL,
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 1500,           // WHY: Enough for a detailed multi-day itinerary
      temperature: 0.7,           // WHY: Creative but consistent (same as OpenAI setting)
      top_p: 0.95,                // WHY: Nucleus sampling for quality output
    })

    const itinerary = response.choices[0].message.content?.trim()

    if (!itinerary || itinerary.length < 100) {
      throw new Error('HuggingFace returned an empty or too-short response')
    }

    logger.info(`✅ [HuggingFace] Itinerary generated (${itinerary.length} chars)`)

    return {
      itinerary,
      tokensUsed: 0, // WHY: HuggingFace free tier doesn't report token usage
    }
  } catch (error: any) {
    const errorMessage = error?.message || ''

    // WHY: HuggingFace free models go to sleep after inactivity
    // WHY: If we get a "loading" error, wait and retry automatically
    if (typeof errorMessage === 'string' && errorMessage.toLowerCase().includes('loading')) {
      logger.warn('⏳ [HuggingFace] Model is cold/loading. Waiting 30s before retrying...')
      await new Promise((resolve) => setTimeout(resolve, 30000))
      return generateItineraryHF(destination, days) // Retry once
    }

    logger.error(`❌ [HuggingFace] Text generation failed: ${errorMessage}`)
    throw new Error(`Failed to generate itinerary via HuggingFace: ${errorMessage}`)
  }
}

function buildItineraryPrompt(destination: string, days: number): string {
  return `You are an expert travel planner. Create a detailed ${days}-day travel itinerary for ${destination}.

For each day, include:
- Morning activity with location name and estimated time
- Afternoon activity with location name and estimated time  
- Evening activity with dinner recommendation
- Brief transport directions between locations
- Estimated daily budget (excluding accommodation)

Also include:
- 3-5 cultural tips for the destination
- Best time of year to visit
- One hidden gem that most tourists miss

Format each day clearly as "Day 1:", "Day 2:", etc.
Keep the response practical and actionable. Prioritize walkable routes and authentic local experiences.`
}

/**
 * Generate a short summary of the itinerary for vector search
 * WHY: We embed the SUMMARY (not the full itinerary) for better search results
 * WHY: Summaries capture the "vibe" of the trip more cleanly
 */
export const generateSummaryHF = async (
  destination: string,
  days: number,
  itinerary: string
): Promise<string> => {
  try {
    const prompt = `Summarize this ${days}-day trip to ${destination} in exactly 2 sentences. Focus on the main highlights and the type of experience (romantic, adventure, cultural, etc.):

${itinerary.substring(0, 500)}

Write ONLY the 2-sentence summary, nothing else.`

    const response = await hf.chatCompletion({
      model: TEXT_GENERATION_MODEL,
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 150,
      temperature: 0.3,          // WHY: Low temperature = factual summary, less creative
    })

    const summary = response.choices[0].message.content?.trim()

    if (!summary || summary.length < 20) {
      // WHY: If summary generation fails, fall back to a simple extraction
      return extractFallbackSummary(destination, days, itinerary)
    }

    return summary.substring(0, 500) // WHY: Schema has 500 char limit on summaries
  } catch {
    // WHY: Summary is not critical — if it fails, we use a simple fallback
    logger.warn('⚠️ [HuggingFace] Summary generation failed, using fallback')
    return extractFallbackSummary(destination, days, itinerary)
  }
}

/**
 * Fallback summary extractor (no AI needed)
 * WHY: If HuggingFace is down, we still need SOME summary for the vector search
 */
function extractFallbackSummary(destination: string, days: number, itinerary: string): string {
  // Take first 250 characters and find the last complete sentence
  let summary = itinerary.substring(0, 250)
  const lastPeriod = summary.lastIndexOf('.')
  if (lastPeriod > 50) {
    summary = summary.substring(0, lastPeriod + 1)
  }
  return `A ${days}-day trip to ${destination}. ${summary}`.substring(0, 500)
}
