// WHY: TypeScript interfaces for type safety
// WHY: Separate from model for cleaner imports

import { Request } from 'express'

export interface RegisterInput {
  name: string
  email: string
  password: string
}

export interface LoginInput {
  email: string
  password: string
}

export interface AuthResponse {
  success: boolean
  token: string
  user: {
    id: string
    name: string
    email: string
    plan: string
  }
}

// WHY: Extend Express Request to include user from JWT
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string
        email: string
      }
    }
  }
}

// Export type for controllers to use
export type AuthRequest = Request
