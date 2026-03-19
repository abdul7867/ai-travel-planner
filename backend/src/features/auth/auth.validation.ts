import { z } from 'zod'

// WHY: Zod schemas for input validation
// WHY: Type-safe validation with TypeScript integration

export const registerSchema = z.object({
  name: z
    .string()
    .min(2, 'Name must be at least 2 characters')
    .max(50, 'Name cannot exceed 50 characters')
    .trim(),
  
  email: z
    .string()
    .email('Invalid email address')
    .toLowerCase()
    .trim(),
  
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters')
    .max(100, 'Password cannot exceed 100 characters')
    // WHY: Max length prevents denial-of-service via large passwords
})

export const loginSchema = z.object({
  email: z
    .string()
    .email('Invalid email address')
    .toLowerCase()
    .trim(),
  
  password: z
    .string()
    .min(1, 'Password is required')
})

// WHY: Type inference from Zod schemas
export type RegisterValidated = z.infer<typeof registerSchema>
export type LoginValidated = z.infer<typeof loginSchema>
