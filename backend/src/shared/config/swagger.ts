// Swagger/OpenAPI Configuration
// WHY: Generates interactive API documentation from JSDoc comments

import swaggerJsdoc from 'swagger-jsdoc';
import { env } from './env';

// OpenAPI 3.0 specification
const swaggerDefinition = {
  openapi: '3.0.0',
  info: {
    title: 'AI Travel Planner API',
    version: '1.0.0',
    description: `
Production-grade AI Travel Planner SaaS API.

**Features:**
- 🔐 JWT Authentication
- ✈️ Trip CRUD Operations
- 🤖 AI Itinerary Generation (Hugging Face / Llama 3 & Mistral)
- 🔍 Semantic Search (MongoDB Vector Search & Hugging Face BGE Embeddings)
- 🚦 Rate Limiting (Redis)
- 📊 Error Logging (Winston)

**Tech Stack:** Node.js + Express + TypeScript + MongoDB + Hugging Face + Redis
    `.trim(),
    contact: {
      name: 'API Support',
      email: 'support@aitravelplanner.com',
    },
    license: {
      name: 'MIT',
      url: 'https://opensource.org/licenses/MIT',
    },
  },
  servers: [
    {
      url: `http://localhost:${env.PORT || 5000}`,
      description: 'Development server',
    },
    {
      url: 'https://api.aitravelplanner.com',
      description: 'Production server',
    },
  ],
  // Security schemes (JWT authentication)
  components: {
    securitySchemes: {
      BearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Enter your JWT token from /api/auth/login',
      },
    },
    // Reusable schemas
    schemas: {
      Error: {
        type: 'object',
        properties: {
          success: {
            type: 'boolean',
            example: false,
          },
          message: {
            type: 'string',
            example: 'Error message here',
          },
          type: {
            type: 'string',
            example: 'ValidationError',
          },
        },
      },
      Trip: {
        type: 'object',
        properties: {
          _id: {
            type: 'string',
            example: '507f1f77bcf86cd799439011',
          },
          destination: {
            type: 'string',
            example: 'Paris',
          },
          days: {
            type: 'number',
            example: 3,
          },
          userId: {
            type: 'string',
            example: '507f1f77bcf86cd799439012',
          },
          itinerary: {
            type: 'string',
            example: 'Day 1: Visit Eiffel Tower...',
            nullable: true,
          },
          itinerarySummary: {
            type: 'string',
            example: '3-day Paris adventure',
            nullable: true,
          },
          embedding: {
            type: 'array',
            items: { type: 'number' },
            example: [0.1, 0.2, 0.3],
            nullable: true,
          },
          aiGeneratedCount: {
            type: 'number',
            example: 1,
          },
          lastAiGeneratedAt: {
            type: 'string',
            format: 'date-time',
            nullable: true,
          },
          status: {
            type: 'string',
            enum: ['draft', 'active', 'completed'],
            example: 'draft',
          },
          createdAt: {
            type: 'string',
            format: 'date-time',
          },
          updatedAt: {
            type: 'string',
            format: 'date-time',
          },
        },
      },
      User: {
        type: 'object',
        properties: {
          _id: {
            type: 'string',
            example: '507f1f77bcf86cd799439011',
          },
          name: {
            type: 'string',
            example: 'John Doe',
          },
          email: {
            type: 'string',
            format: 'email',
            example: 'john@example.com',
          },
          createdAt: {
            type: 'string',
            format: 'date-time',
          },
        },
      },
    },
  },
  // Apply JWT auth globally (can override per endpoint)
  security: [
    {
      BearerAuth: [],
    },
  ],
  tags: [
    {
      name: 'Authentication',
      description: 'User registration and login endpoints',
    },
    {
      name: 'Trips',
      description: 'Trip CRUD operations and AI generation',
    },
    {
      name: 'Search',
      description: 'Vector search and discovery features',
    },
  ],
};

// Options for swagger-jsdoc
const swaggerOptions = {
  swaggerDefinition,
  // Path to API route files with JSDoc comments
  apis: [
    './src/features/*/*.routes.ts',
    './src/features/**/*.routes.ts',
  ],
};

// Generate OpenAPI specification
export const swaggerSpec = swaggerJsdoc(swaggerOptions);
