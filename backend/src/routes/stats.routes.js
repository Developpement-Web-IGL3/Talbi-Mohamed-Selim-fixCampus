import { Router } from 'express';
import { asyncHandler } from '../middleware/async-handler.js';
import { requireAuth, requireRole } from '../middleware/require-auth.js';
import { get } from '../controllers/stats.controller.js';

export const statsRoutes = Router();
statsRoutes.use(requireAuth, requireRole('admin'));
/** @openapi
 * /api/stats:
 *   get:
 *     summary: Get ticket counts for the admin dashboard
 *     description: Returns counts by status, priority, and room.
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Statistics returned. }
 *       401: { description: Authentication is required. }
 *       403: { description: Admin role is required. }
 */
statsRoutes.get('/', asyncHandler(get));
