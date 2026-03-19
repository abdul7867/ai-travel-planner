import OpenAI from 'openai'
import { env } from '../config/env'

// WHY: Single OpenAI client instance (reused across app)
// WHY: Don't create new client for each request (wasteful)
// WHY: OpenAI is still used for GPT-4 itinerary generation
// NOTE: Embedding generation has moved to @shared/services/embedding/
const openai = new OpenAI({
  apiKey: env.OPENAI_API_KEY || 'missing-key'
  // WHY: We pass a placeholder if key is missing so the client can be created
  // WHY: Actual error is thrown when trying to use it (generateItinerary)
})

/**
 * Generate AI itinerary using GPT-4
 * Returns: { itinerary: string, tokensUsed: number }
 * 
 * NOTE: For embedding generation, use:
 *   import { generateEmbedding } from '@shared/services/embedding'
 */
export const generateItinerary = async (
  destination: string,
  days: number
): Promise<{ itinerary: string; tokensUsed: number }> => {
  // Guard: Ensure OpenAI API key is set
  if (!env.OPENAI_API_KEY) {
    throw new Error(
      'OPENAI_API_KEY is required for itinerary generation. ' +
      'Please set it in your .env file.'
    )
  }

  try {
    // Production-grade system prompt (optimized for cost and quality)
    const systemPrompt = `You are an expert travel planner creating practical, budget-conscious itineraries.

Generate a ${days}-day itinerary for ${destination} with:
- Morning/afternoon/evening activities per day
- Opening hours and transport directions
- Restaurant recommendations (breakfast/lunch/dinner)
- Cultural insights and local etiquette
- Budget: $100-200/day (lodging excluded)

FORMAT (strict):
Day 1:
Morning: [Activity] | [Hours] | [How to get there] | [Breakfast spot]
Afternoon: [Activity] | [Hours] | [Transport]
Evening: [Activity] | [Hours] | [Dinner recommendation]

[Repeat for all days]

Cultural Tips:
- [3-5 key insights]

Keep under 1500 words. Prioritize walkable routes and authentic experiences.`

    const response = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        {
          role: 'system',
          content: systemPrompt,
        },
        {
          role: 'user',
          content: `Create itinerary for ${destination}, ${days} days`,
        },
      ],
      temperature: 0.7,
      // WHY: 0.7 = creative but consistent (not random)
      max_tokens: 2000,
      // WHY: Limit response length (controls cost - tokens = money!)
    })

    const itinerary = response.choices[0].message.content || ''

    if (!itinerary) {
      throw new Error('OpenAI returned empty response')
    }

    // Track token usage for cost monitoring
    const tokensUsed = response.usage?.total_tokens || 0

    return {
      itinerary,
      tokensUsed,
    }
  } catch (error) {
    console.error('❌ Error generating itinerary:', error)
    throw new Error('Failed to generate itinerary')
  }
}

