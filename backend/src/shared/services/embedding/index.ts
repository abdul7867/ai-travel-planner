// Embedding Service - Central Export
// WHY: Clean import path for the rest of the app
// USAGE: import { generateEmbedding } from '@shared/services/embedding'

export { generateEmbedding, getEmbeddingDimensions, getProviderName, hasFallback } from './embedding.service'
export type { EmbeddingProvider, EmbeddingProviderType } from './embedding.types'
