// OpenAI Embedding Provider
// WHY: Keeps OpenAI as a FALLBACK option for embeddings
// WHY: Higher quality + faster, but costs money

import OpenAI from 'openai'
import { EmbeddingProvider } from './embedding.types'

// WHY: text-embedding-ada-002 returns exactly 1536 dimensions
// WHY: Must use same model for ALL embeddings (can't mix models!)
const OPENAI_MODEL = 'text-embedding-ada-002'
const DIMENSIONS = 1536

export class OpenAIEmbeddingProvider implements EmbeddingProvider {
  name = 'openai'
  dimensions = DIMENSIONS
  private client: OpenAI

  constructor(apiKey: string) {
    // WHY: Single client instance (reused across all requests)
    this.client = new OpenAI({ apiKey })
  }

  async generateEmbedding(text: string): Promise<number[]> {
    try {
      const response = await this.client.embeddings.create({
        model: OPENAI_MODEL,
        input: text.trim(),
      })

      return response.data[0].embedding
      // WHY: Returns array of exactly 1536 numbers
    } catch (error: any) {
      console.error('❌ OpenAI embedding error:', error?.message || error)
      throw new Error('Failed to generate embedding via OpenAI')
    }
  }
}
