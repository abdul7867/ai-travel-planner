import { z } from 'zod';

// Create trip validation
export const createTripSchema = z.object({
  body: z.object({
    destination: z
      .string({
        required_error: 'Destination is required',
      })
      .min(2, 'Destination must be at least 2 characters')
      .max(100, 'Destination must not exceed 100 characters')
      .trim(),
    days: z
      .number({
        required_error: 'Number of days is required',
        invalid_type_error: 'Days must be a number',
      })
      .int('Days must be an integer')
      .min(1, 'Trip must be at least 1 day')
      .max(30, 'Trip cannot exceed 30 days'),
  }),
});

// Update trip validation
export const updateTripSchema = z.object({
  params: z.object({
    id: z.string().min(1, 'Trip ID is required'),
  }),
  body: z.object({
    destination: z
      .string()
      .min(2, 'Destination must be at least 2 characters')
      .max(100, 'Destination must not exceed 100 characters')
      .trim()
      .optional(),
    days: z
      .number()
      .int('Days must be an integer')
      .min(1, 'Trip must be at least 1 day')
      .max(30, 'Trip cannot exceed 30 days')
      .optional(),
    status: z.enum(['draft', 'active', 'completed']).optional(),
  }),
});

// Trip ID param validation
export const tripIdSchema = z.object({
  params: z.object({
    id: z.string().min(1, 'Trip ID is required'),
  }),
});

// Type inference from schemas
export type CreateTripInput = z.infer<typeof createTripSchema>['body'];
export type UpdateTripInput = z.infer<typeof updateTripSchema>['body'];
