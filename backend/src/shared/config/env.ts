import dotenv from 'dotenv'

// Load environment variables from .env file
dotenv.config()

// WHY: Validating env vars at startup prevents runtime errors
// WHY: Better to fail fast than to start with missing config

interface EnvConfig {
  NODE_ENV: string
  PORT: number
  MONGODB_URI: string
  JWT_SECRET: string
  JWT_EXPIRES_IN: string
  OPENAI_API_KEY: string
  // WHY: Embedding provider selection ('openai' | 'huggingface')
  // WHY: Default is 'huggingface' (FREE!)
  EMBEDDING_PROVIDER: string
  // WHY: Itinerary provider selection ('openai' | 'huggingface')
  // WHY: Default is 'huggingface' (FREE! No OpenAI key needed)
  ITINERARY_PROVIDER: string
  // WHY: Optional HuggingFace token — works without it but recommended
  // WHY: Get yours FREE at: https://huggingface.co/settings/tokens
  HUGGINGFACE_API_TOKEN?: string
  REDIS_URL?: string
  REDIS_HOST?: string
  REDIS_PORT?: number
  REDIS_PASSWORD?: string
  CORS_ORIGIN: string
}

function validateEnv(): EnvConfig {
  // WHY: Core env vars always required
  const required = [
    'MONGODB_URI',
    'JWT_SECRET',
  ]

  const missing = required.filter(key => !process.env[key])

  // WHY: OPENAI_API_KEY is still needed for GPT-4 itinerary generation
  // WHY: But it's now optional at startup if using HuggingFace for embeddings
  const embeddingProvider = process.env.EMBEDDING_PROVIDER || 'huggingface'
  if (!process.env.OPENAI_API_KEY) {
    console.warn(
      '⚠️  OPENAI_API_KEY not set. GPT-4 itinerary generation will not work.\n' +
      '   Embedding provider: ' + embeddingProvider + ' (does not require OpenAI key)'
    )
  }

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(', ')}\n` +
      'Please copy .env.example to .env and fill in the values.'
    )
  }

  return {
    NODE_ENV: process.env.NODE_ENV || 'development',
    PORT: parseInt(process.env.PORT || '5000', 10),
    MONGODB_URI: process.env.MONGODB_URI!,
    JWT_SECRET: process.env.JWT_SECRET!,
    JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',
    OPENAI_API_KEY: process.env.OPENAI_API_KEY || '',
    EMBEDDING_PROVIDER: embeddingProvider,
    ITINERARY_PROVIDER: process.env.ITINERARY_PROVIDER || 'huggingface',
    HUGGINGFACE_API_TOKEN: process.env.HUGGINGFACE_API_TOKEN,
    REDIS_URL: process.env.REDIS_URL,
    REDIS_HOST: process.env.REDIS_HOST,
    REDIS_PORT: process.env.REDIS_PORT ? parseInt(process.env.REDIS_PORT, 10) : undefined,
    REDIS_PASSWORD: process.env.REDIS_PASSWORD,
    CORS_ORIGIN: process.env.CORS_ORIGIN || 'http://localhost:3000'
  }
}

export const env = validateEnv()
