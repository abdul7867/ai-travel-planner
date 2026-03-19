import { Response } from 'express';
import { AuthRequest } from '@features/auth/auth.types';
import * as tripService from './trip.service';
import { asyncHandler } from '@shared/utils/asyncHandler';
import { createTripSchema, updateTripSchema, tripIdSchema } from './trip.validation';
import { queueItineraryGeneration, getJobStatus } from '@shared/jobs/processors';
import { invalidateTripCache, invalidateUserCache } from '@shared/utils/cache';

/**
 * @route   POST /api/trips
 * @desc    Create a new trip
 * @access  Private
 */
export const createTrip = asyncHandler(async (req: AuthRequest, res: Response) => {
  // Validate input
  const { body } = createTripSchema.parse({ body: req.body });

  // Get userId from JWT (secure!)
  const userId = req.user!.id;

  // Create trip
  const trip = await tripService.createTrip(userId, body);

  // Invalidate user's trip list cache
  await invalidateUserCache(userId);

  res.status(201).json({
    success: true,
    data: trip,
  });
});

/**
 * @route   GET /api/trips
 * @desc    Get all trips for logged-in user
 * @access  Private
 */
export const getMyTrips = asyncHandler(async (req: AuthRequest, res: Response) => {
  const userId = req.user!.id;

  const trips = await tripService.getUserTrips(userId);

  res.status(200).json({
    success: true,
    count: trips.length,
    data: trips,
  });
});

/**
 * @route   GET /api/trips/:id
 * @desc    Get a single trip by ID
 * @access  Private
 */
export const getTripById = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { params } = tripIdSchema.parse({ params: req.params });
  const userId = req.user!.id;

  const trip = await tripService.getTripById(params.id, userId);

  res.status(200).json({
    success: true,
    data: trip,
  });
});

/**
 * @route   PUT /api/trips/:id
 * @desc    Update a trip
 * @access  Private
 */
export const updateTrip = asyncHandler(async (req: AuthRequest, res: Response) => {
  const validated = updateTripSchema.parse({
    params: req.params,
    body: req.body,
  });

  const userId = req.user!.id;

  const trip = await tripService.updateTrip(validated.params.id, userId, validated.body);

  // Invalidate caches for this trip
  await invalidateTripCache(validated.params.id, userId);

  res.status(200).json({
    success: true,
    data: trip,
  });
});

/**
 * @route   DELETE /api/trips/:id
 * @desc    Delete a trip
 * @access  Private
 */
export const deleteTrip = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { params } = tripIdSchema.parse({ params: req.params });
  const userId = req.user!.id;

  await tripService.deleteTrip(params.id, userId);

  // Invalidate caches for this trip
  await invalidateTripCache(params.id, userId);

  res.status(200).json({
    success: true,
    message: 'Trip deleted successfully',
  });
});

/**
 * @route   POST /api/trips/:id/generate
 * @desc    Queue AI itinerary generation in background
 * @access  Private
 */
export const generateItinerary = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { params } = tripIdSchema.parse({ params: req.params });
  const userId = req.user!.id;

  // Verify trip exists and user owns it
  const trip = await tripService.getTripById(params.id, userId);

  // Queue the job (non-blocking!)
  const job = await queueItineraryGeneration(params.id, userId);

  // Return immediately with job ID
  res.status(202).json({
    success: true,
    message: 'Itinerary generation started',
    jobId: job.id,
    statusUrl: `/api/trips/${params.id}/status/${job.id}`,
  });
});

/**
 * @route   GET /api/trips/:id/status/:jobId
 * @desc    Check status of a background itinerary generation job
 * @access  Private
 */
export const checkJobStatus = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { id: tripId, jobId } = req.params;
  const userId = req.user!.id;

  // Verify trip exists and user owns it
  await tripService.getTripById(tripId, userId);

  // Get job status
  const jobStatus = await getJobStatus(jobId);

  if (!jobStatus) {
    res.status(404).json({
      success: false,
      message: 'Job not found',
    });
    return;
  }

  res.status(200).json({
    success: true,
    data: jobStatus,
  });
});
