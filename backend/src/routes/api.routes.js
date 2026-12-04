import { Router } from 'express';
import { getApiInfo } from '../controllers/api.controller.js';
import { healthRoutes } from './health.routes.js';
import { authRoutes } from './auth.routes.js';
import { ticketRoutes } from './tickets.routes.js';
import { roomRoutes } from './rooms.routes.js';
import { userRoutes } from './users.routes.js';
import { statsRoutes } from './stats.routes.js';
import { interventionRoutes } from './interventions.routes.js';

export const apiRoutes = Router();

/**
 * @openapi
 * /api:
 *   get:
 *     summary: Describe the FixIt Campus API
 *     responses:
 *       200:
 *         description: API name and documentation path.
 */
apiRoutes.get('/', getApiInfo);
apiRoutes.use('/health', healthRoutes);
apiRoutes.use('/auth', authRoutes);
apiRoutes.use('/tickets', ticketRoutes);
apiRoutes.use('/rooms', roomRoutes);
apiRoutes.use('/users', userRoutes);
apiRoutes.use('/stats', statsRoutes);
apiRoutes.use('/interventions', interventionRoutes);
