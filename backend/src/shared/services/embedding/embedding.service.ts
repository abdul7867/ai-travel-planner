// Embedding Service — Provider Router with Fallback
// WHY: Single entry point for ALL embedding generation across the app
// WHY: Picks the right provider based on EMBEDDING_PROVIDER env var
// WHY: Falls back to OpenAI if HuggingFace fails (reliability!)

import { env } from '../../config/env'
import { EmbeddingProvider, EmbeddingProviderType } from './embedding.types'
import { HuggingFaceEmbeddingProvider } from './huggingface.provider'
import { OpenAIEmbeddingProvider } from './openai.provider'

// ==========================================
// PROVIDER FACTORY
// ==========================================

/**
 * Create the PRIMARY embedding provider based on env config
 * WHY: Single place to switch providers — change EMBEDDING_PROVIDER env var
 */
function createProvider(providerType: EmbeddingProviderType): EmbeddingProvider {
  switch (providerType) {
    case 'openai':
      if (!env.OPENAI_API_KEY) {
        throw new Error('OPENAI_API_KEY required when EMBEDDING_PROVIDER=openai')
      }
      return new OpenAIEmbeddingProvider(env.OPENAI_API_KEY)

    case 'huggingface':
      return new HuggingFaceEmbeddingProvider(env.HUGGINGFACE_API_TOKEN)

    default:
      throw new Error(`Unknown EMBEDDING_PROVIDER: ${providerType}`)
  }
}

/**
 * Create the FALLBACK provider (OpenAI) if available
 * WHY: If HuggingFace fails (rate limit, cold start), we fallback to OpenAI
 * WHY: Only creates fallback if OpenAI key is available AND primary is not OpenAI
 */
function createFallbackProvider(
  primaryType: EmbeddingProviderType
): EmbeddingProvider | null {
  // No fallback needed if primary is already OpenAI
  if (primaryType === 'openai') return null

  // Fallback to OpenAI only if API key is available
  if (env.OPENAI_API_KEY) {
    return new OpenAIEmbeddingProvider(env.OPENAI_API_KEY)
  }

  return null
}

// ==========================================
// SINGLETON INSTANCES
// ==========================================

const providerType: EmbeddingProviderType =
  (env.EMBEDDING_PROVIDER as EmbeddingProviderType) || 'huggingface'

const primaryProvider = createProvider(providerType)
const fallbackProvider = createFallbackProvider(providerType)

// Log which provider is active at startup
console.log(`🔌 Embedding provider: ${primaryProvider.name} (${primaryProvider.dimensions} dimensions)`)
if (fallbackProvider) {
  console.log(`🔄 Fallback provider: ${fallbackProvider.name} (${fallbackProvider.dimensions} dimensions)`)
}

// ==========================================
// EXPORTED FUNCTIONS
// ==========================================

/**
 * Generate embedding using the configured provider
 * Falls back to OpenAI if primary provider fails and OpenAI key is available
 *
 * DROP-IN REPLACEMENT for the old generateEmbedding from openai.service.ts
 */
export const generateEmbedding = async (text: string): Promise<number[]> => {
  try {
    // Try primary provider first (HuggingFace by default — FREE!)
    return await primaryProvider.generateEmbedding(text)
  } catch (primaryError: any) {
    // If no fallback available, throw the original error
    if (!fallbackProvider) {
      throw primaryError
    }

    // Attempt fallback to OpenAI
    console.warn(
      `⚠️ Primary embedding provider (${primaryProvider.name}) failed, ` +
      `falling back to ${fallbackProvider.name}...`
    )
    console.warn(`   Primary error: ${primaryError.message}`)

    try {
      const result = await fallbackProvider.generateEmbedding(text)
      console.log(`✅ Fallback provider (${fallbackProvider.name}) succeeded`)
      return result
    } catch (fallbackError: any) {
      // Both providers failed — throw a combined error
      console.error('❌ Both embedding providers failed!')
      console.error(`   Primary (${primaryProvider.name}): ${primaryError.message}`)
      console.error(`   Fallback (${fallbackProvider.name}): ${fallbackError.message}`)
      throw new Error(
        `All embedding providers failed. ` +
        `Primary: ${primaryError.message}. ` +
        `Fallback: ${fallbackError.message}`
      )
    }
  }
}

/**
 * Get the current PRIMARY provider's dimensions (for validation)
 * WHY: Trip model needs to know expected dimensions for validation
 */
export const getEmbeddingDimensions = (): number => {
  return primaryProvider.dimensions
}

/**
 * Get the current provider name (for logging/debugging)
 */
export const getProviderName = (): string => {
  return primaryProvider.name
}

/**
 * Check if fallback is available
 */
export const hasFallback = (): boolean => {
  return fallbackProvider !== null
}

export default primaryProvider
