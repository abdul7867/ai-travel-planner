// Embedding Provider Interface
// WHY: Any provider (OpenAI, HuggingFace, etc.) must implement this contract
// WHY: Makes switching providers a 1-line env var change

/**
 * Interface that every embedding provider must implement
 * This is the Strategy Pattern — swap providers without changing calling code
 */
export interface EmbeddingProvider {
  /** Provider name (for logging) */
  name: string

  /** Number of dimensions this provider returns */
  dimensions: number

  /** Convert text into a numeric vector (embedding) */
  generateEmbedding(text: string): Promise<number[]>
}

/** Supported embedding provider types */
export type EmbeddingProviderType = 'openai' | 'huggingface'
