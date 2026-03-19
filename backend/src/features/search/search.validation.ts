import { z } from 'zod';

// Search query validation
export const searchQuerySchema = z.object({
  query: z.object({
    q: z
      .string({
        required_error: 'Search query is required',
      })
      .min(2, 'Search query must be at least 2 characters')
      .max(200, 'Search query must not exceed 200 characters')
      .trim(),
    limit: z
      .string()
      .optional()
      .transform((val) => (val ? parseInt(val, 10) : 5))
      .pipe(z.number().int().min(1).max(20)),
  }),
});

// Copy trip validation
export const copyTripSchema = z.object({
  params: z.object({
    id: z.string().min(1, 'Trip ID is required'),
  }),
});

// Type inference
export type SearchQueryInput = z.infer<typeof searchQuerySchema>['query'];
export type CopyTripParams = z.infer<typeof copyTripSchema>['params'];
