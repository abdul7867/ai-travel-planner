import { Router } from 'express';
import { protect } from '@features/auth/auth.middleware';
import { searchLimiter, crudLimiter } from '@shared/middleware/rateLimiter';
import * as searchController from './search.controller';

const router = Router();

// All search routes require authentication
router.use(protect);

/**
 * @swagger
 * /api/search/my-trips:
 *   get:
 *     summary: Semantic search in your own trips
 *     description: |
 *       Uses MongoDB Atlas Vector Search to find semantically similar trips.
 *       Only searches trips owned by authenticated user.
 *     tags: [Search]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: query
 *         required: true
 *         schema:
 *           type: string
 *         description: Search query (natural language)
 *         example: romantic beach vacation with snorkeling
 *       - in: query
 *         name: limit
 *         schema:
 *           type: number
 *           default: 5
 *         description: Number of results to return
 *     responses:
 *       200:
 *         description: Search results retrieved successfully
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
 *                     allOf:
 *                       - $ref: '#/components/schemas/Trip'
 *                       - type: object
 *                         properties:
 *                           score:
 *                             type: number
 *                             description: Similarity score (0-1, higher is better)
 *                             example: 0.85
 *       400:
 *         description: Missing or invalid query parameter
 *       401:
 *         description: Not authenticated
 *       429:
 *         description: Rate limit exceeded (20 searches/hour)
 */
router.get('/my-trips', searchLimiter, searchController.searchMyTrips);

/**
 * @swagger
 * /api/search/discover:
 *   get:
 *     summary: Discover public trips from all users
 *     description: |
 *       Search across all active/completed trips in the platform.
 *       Great for finding inspiration from other travelers.
 *       Only returns trips with status 'active' or 'completed'.
 *     tags: [Search]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: query
 *         required: true
 *         schema:
 *           type: string
 *         description: Search query (natural language)
 *         example: adventure trip with hiking in mountains
 *       - in: query
 *         name: limit
 *         schema:
 *           type: number
 *           default: 10
 *         description: Number of results to return
 *     responses:
 *       200:
 *         description: Discovery results retrieved successfully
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
 *                     type: object
 *                     properties:
 *                       _id:
 *                         type: string
 *                       destination:
 *                         type: string
 *                       days:
 *                         type: number
 *                       itinerarySummary:
 *                         type: string
 *                       status:
 *                         type: string
 *                       score:
 *                         type: number
 *                         description: Similarity score
 *       400:
 *         description: Missing or invalid query parameter
 *       401:
 *         description: Not authenticated
 *       429:
 *         description: Rate limit exceeded (20 searches/hour)
 */
router.get('/discover', searchLimiter, searchController.discoverTrips);

/**
 * @swagger
 * /api/search/copy/{id}:
 *   post:
 *     summary: Copy a trip from discovery to your account
 *     description: |
 *       Creates a duplicate of another user's trip in your account.
 *       The copied trip will have:
 *       - Same destination, days, itinerary, summary
 *       - Your userId (not original owner's)
 *       - Status set to 'draft'
 *       - aiGeneratedCount reset to 0
 *       - Same embedding (reused to save API costs)
 *     tags: [Search]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: MongoDB ObjectId of the trip to copy
 *     responses:
 *       201:
 *         description: Trip copied successfully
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
 *         description: Cannot copy your own trip or trip has no itinerary
 *       401:
 *         description: Not authenticated
 *       404:
 *         description: Trip not found
 *       429:
 *         description: Rate limit exceeded (50 operations/hour)
 */
router.post('/copy/:id', crudLimiter, searchController.copyTrip);

export default router;
