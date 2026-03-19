import { Response } from 'express';
import { AuthRequest } from '@features/auth/auth.types';
import * as searchService from './search.service';
import { asyncHandler } from '@shared/utils/asyncHandler';
import { searchQuerySchema, copyTripSchema } from './search.validation';

/**
 * @route   GET /api/search/my-trips?q=beach&limit=5
 * @desc    Search user's own trips (private)
 * @access  Private
 */
export const searchMyTrips = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { query } = searchQuerySchema.parse({ query: req.query });
  const userId = req.user!.id;

  const results = await searchService.searchMyTrips(userId, query.q, query.limit);

  res.status(200).json({
    success: true,
    count: results.length,
    query: query.q,
    data: results,
  });
});

/**
 * @route   GET /api/search/discover?q=romantic%20Paris&limit=10
 * @desc    Discover trips from all users (public)
 * @access  Private (must be logged in to discover)
 */
export const discoverTrips = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { query } = searchQuerySchema.parse({ query: req.query });

  const results = await searchService.discoverTrips(query.q, query.limit);

  res.status(200).json({
    success: true,
    count: results.length,
    query: query.q,
    data: results,
  });
});

/**
 * @route   POST /api/search/copy/:id
 * @desc    Copy a trip from discovery
 * @access  Private
 */
export const copyTrip = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { params } = copyTripSchema.parse({ params: req.params });
  const userId = req.user!.id;

  const result = await searchService.copyTrip(params.id, userId);

  res.status(201).json({
    success: true,
    data: result,
  });
});
