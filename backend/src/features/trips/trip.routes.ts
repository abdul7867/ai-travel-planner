import { Router } from 'express';
import { protect } from '@features/auth/auth.middleware';
import { crudLimiter, aiGenerationLimiter } from '@shared/middleware/rateLimiter';
import { cacheMiddleware } from '@shared/middleware/cache';
import { CACHE_TTL } from '@shared/utils/cache';
import * as tripController from './trip.controller';

const router = Router();

// All trip routes require authentication
router.use(protect);

/**
 * @swagger
 * /api/trips:
 *   post:
 *     summary: Create a new trip (draft status)
 *     tags: [Trips]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - destination
 *               - days
 *             properties:
 *               destination:
 *                 type: string
 *                 minLength: 2
 *                 maxLength: 100
 *                 example: Paris, France
 *               days:
 *                 type: number
 *                 minimum: 1
 *                 maximum: 30
 *                 example: 5
 *     responses:
 *       201:
 *         description: Trip created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/Trip'
 *       400:
 *         description: Validation error
 *       401:
 *         description: Not authenticated
 *       429:
 *         description: Rate limit exceeded (50 operations/hour)
 */
router.post('/', crudLimiter, tripController.createTrip);

/**
 * @swagger
 * /api/trips:
 *   get:
 *     summary: Get all trips for authenticated user
 *     tags: [Trips]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Trips retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Trip'
 *       401:
 *         description: Not authenticated
 */
router.get('/', cacheMiddleware(CACHE_TTL.MEDIUM), tripController.getMyTrips);

/**
 * @swagger
 * /api/trips/{id}:
 *   get:
 *     summary: Get trip by ID (must own trip)
 *     tags: [Trips]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: MongoDB ObjectId of the trip
 *         example: 507f1f77bcf86cd799439011
 *     responses:
 *       200:
 *         description: Trip retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/Trip'
 *       401:
 *         description: Not authenticated
 *       403:
 *         description: Forbidden (trip belongs to another user)
 *       404:
 *         description: Trip not found
 */
router.get('/:id', cacheMiddleware(CACHE_TTL.LONG), tripController.getTripById);

/**
 * @swagger
 * /api/trips/{id}:
 *   put:
 *     summary: Update trip (must own trip)
 *     tags: [Trips]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: MongoDB ObjectId of the trip
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               destination:
 *                 type: string
 *                 example: Tokyo, Japan
 *               days:
 *                 type: number
 *                 example: 7
 *               status:
 *                 type: string
 *                 enum: [draft, active, completed]
 *                 example: active
 *     responses:
 *       200:
 *         description: Trip updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/Trip'
 *       401:
 *         description: Not authenticated
 *       403:
 *         description: Forbidden (not your trip)
 *       404:
 *         description: Trip not found
 *       429:
 *         description: Rate limit exceeded
 */
router.put('/:id', crudLimiter, tripController.updateTrip);

/**
 * @swagger
 * /api/trips/{id}:
 *   delete:
 *     summary: Delete trip (must own trip)
 *     tags: [Trips]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: MongoDB ObjectId of the trip
 *     responses:
 *       200:
 *         description: Trip deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Trip deleted successfully
 *       401:
 *         description: Not authenticated
 *       403:
 *         description: Forbidden (not your trip)
 *       404:
 *         description: Trip not found
 *       429:
 *         description: Rate limit exceeded
 */
router.delete('/:id', crudLimiter, tripController.deleteTrip);

/**
 * @swagger
 * /api/trips/{id}/generate:
 *   post:
 *     summary: Generate AI itinerary using GPT-4
 *     description: |
 *       Generates a detailed travel itinerary using OpenAI GPT-4.
 *       **Rate Limits:**
 *       - 5 generations per trip (lifetime limit)
 *       - 60 second cooldown between generations
 *       - 5 generations per hour (endpoint limit)
 *     tags: [Trips]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: MongoDB ObjectId of the trip
 *     responses:
 *       202:
 *         description: Itinerary generation started (background job queued)
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Itinerary generation started
 *                 jobId:
 *                   type: string
 *                   example: "123"
 *                 statusUrl:
 *                   type: string
 *                   example: /api/trips/507f1f77bcf86cd799439011/status/123
 *       401:
 *         description: Not authenticated
 *       403:
 *         description: Forbidden (not your trip)
 *       404:
 *         description: Trip not found
 *       429:
 *         description: Rate limit exceeded (trip limit, cooldown, or endpoint limit)
 */
router.post('/:id/generate', aiGenerationLimiter, tripController.generateItinerary);

/**
 * @swagger
 * /api/trips/{id}/status/{jobId}:
 *   get:
 *     summary: Check status of background itinerary generation job
 *     tags: [Trips]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: MongoDB ObjectId of the trip
 *       - in: path
 *         name: jobId
 *         required: true
 *         schema:
 *           type: string
 *         description: Bull job ID
 *     responses:
 *       200:
 *         description: Job status retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                       example: "123"
 *                     state:
 *                       type: string
 *                       enum: [waiting, active, completed, failed]
 *                       example: completed
 *                     progress:
 *                       type: number
 *                       minimum: 0
 *                       maximum: 100
 *                       example: 100
 *       401:
 *         description: Not authenticated
 *       403:
 *         description: Forbidden (not your trip)
 *       404:
 *         description: Job or trip not found
 */
router.get('/:id/status/:jobId', cacheMiddleware(CACHE_TTL.SHORT), tripController.checkJobStatus);

export default router;
