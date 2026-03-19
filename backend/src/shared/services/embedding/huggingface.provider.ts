// HuggingFace Embedding Provider
// WHY: FREE alternative to OpenAI for generating text embeddings
// WHY: Uses BAAI/bge-large-en-v1.5 — top-tier model on MTEB leaderboard

import { HfInference } from '@huggingface/inference'
import { EmbeddingProvider } from './embedding.types'

// WHY: This model is one of the best performing English embedding models
// WHY: 1024 dimensions (vs OpenAI's 1536) — slightly smaller, equally powerful
const HUGGINGFACE_MODEL = 'BAAI/bge-large-en-v1.5'
const DIMENSIONS = 1024

export class HuggingFaceEmbeddingProvider implements EmbeddingProvider {
  name = 'huggingface'
  dimensions = DIMENSIONS
  private client: HfInference

  constructor(apiToken?: string) {
    // WHY: Token is optional for HuggingFace but recommended
    // WHY: Without token you get lower rate limits
    // WHY: With token you get ~1000+ requests/day (FREE!)
    this.client = new HfInference(apiToken || undefined)
  }

  async generateEmbedding(text: string): Promise<number[]> {
    try {
      const response = await this.client.featureExtraction({
        model: HUGGINGFACE_MODEL,
        inputs: text.trim(),
      })

      // WHY: HuggingFace can return nested arrays depending on the model
      // WHY: We need a flat number[] array for MongoDB vector search
      const embedding = this.flattenResponse(response)

      if (embedding.length !== DIMENSIONS) {
        throw new Error(
          `Expected ${DIMENSIONS} dimensions, got ${embedding.length}`
        )
      }

      return embedding
    } catch (error: any) {
      const errorMessage = error?.message || error?.error || '';
      
      // WHY: HuggingFace free inference endpoints go to sleep. 
      // If we get a "currently loading" error, we wait 20 seconds and retry instead of failing.
      if (typeof errorMessage === 'string' && errorMessage.toLowerCase().includes('loading')) {
        console.warn('⏳ HuggingFace model is cold/loading. Waiting 20 seconds before retrying...');
        await new Promise((resolve) => setTimeout(resolve, 20000));
        return this.generateEmbedding(text);
      }

      console.error('❌ HuggingFace embedding error:', errorMessage);
      throw new Error('Failed to generate embedding via HuggingFace');
    }
  }

  /**
   * Flatten the HuggingFace response into a simple number[]
   * WHY: Different models return different shapes (nested arrays, etc.)
   * WHY: We always need a flat array of numbers for MongoDB
   */
  private flattenResponse(response: any): number[] {
    // Case 1: Already a flat number array [0.1, 0.2, ...]
    if (Array.isArray(response) && typeof response[0] === 'number') {
      return response as number[]
    }

    // Case 2: Nested array [[0.1, 0.2, ...]] — take the first
    if (Array.isArray(response) && Array.isArray(response[0])) {
      // If it's a 2D array, take first row (single input = single embedding)
      const firstRow = response[0]
      if (typeof firstRow[0] === 'number') {
        return firstRow as number[]
      }
      // 3D array edge case — flatten completely
      return (response as number[][][]).flat(2)
    }

    throw new Error('Unexpected HuggingFace response format')
  }
}
