import { Router } from 'express';
import { asyncHandler } from '../middleware/async-handler.js';
import { requireAuth, requireRole } from '../middleware/require-auth.js';
import * as controller from '../controllers/rooms.controller.js';
import { roomTickets } from '../controllers/tickets.controller.js';

export const roomRoutes = Router();
roomRoutes.use(requireAuth);
/** @openapi
 * /api/rooms:
 *   get:
 *     summary: List rooms
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Rooms returned. }
 *       401: { description: Authentication is required. }
 *   post:
 *     summary: Create a room (admin only)
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, building, floor, equipment_type]
 *             properties:
 *               name: { type: string, maxLength: 120 }
 *               building: { type: string, maxLength: 120 }
 *               floor: { type: integer, minimum: 0 }
 *               equipment_type: { type: string, maxLength: 120 }
 *     responses:
 *       201: { description: Room created. }
 *       400: { description: Invalid room data. }
 *       401: { description: Authentication is required. }
 *       403: { description: Admin role is required. }
 *       409: { description: A room with this name already exists in the building. }
 */
roomRoutes.get('/', asyncHandler(controller.list));
roomRoutes.post('/', requireRole('admin'), asyncHandler(controller.create));
/** @openapi
 * /api/rooms/{id}/tickets:
 *   get:
 *     summary: List tickets in a room
 *     security: [{ bearerAuth: [] }]
 *     parameters: [{ in: path, name: id, required: true, schema: { type: integer, minimum: 1 } }]
 *     responses:
 *       200: { description: Room tickets returned; members see only their own. }
 *       400: { description: Invalid room id. }
 *       401: { description: Authentication is required. }
 */
roomRoutes.get('/:id/tickets', asyncHandler(roomTickets));
/** @openapi
 * /api/rooms/{id}:
 *   get:
 *     summary: Get a room by id
 *     security: [{ bearerAuth: [] }]
 *     parameters: [{ in: path, name: id, required: true, schema: { type: integer } }]
 *     responses:
 *       200: { description: Room returned. }
 *       400: { description: Invalid id. }
 *       401: { description: Authentication is required. }
 *       404: { description: Room not found. }
 *   put:
 *     summary: Update a room (admin only)
 *     security: [{ bearerAuth: [] }]
 *     parameters: [{ in: path, name: id, required: true, schema: { type: integer } }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { type: object, properties: { name: { type: string }, building: { type: string }, floor: { type: integer }, equipment_type: { type: string } } }
 *     responses:
 *       200: { description: Room updated. }
 *       400: { description: Invalid room data. }
 *       401: { description: Authentication is required. }
 *       403: { description: Admin role is required. }
 *       404: { description: Room not found. }
 *       409: { description: Room name conflicts with another room in the building. }
 *   delete:
 *     summary: Delete a room without tickets (admin only)
 *     security: [{ bearerAuth: [] }]
 *     parameters: [{ in: path, name: id, required: true, schema: { type: integer } }]
 *     responses:
 *       204: { description: Room deleted. }
 *       400: { description: Invalid id. }
 *       401: { description: Authentication is required. }
 *       403: { description: Admin role is required. }
 *       404: { description: Room not found. }
 *       409: { description: Room still has tickets. }
 */
roomRoutes.get('/:id', asyncHandler(controller.get));
roomRoutes.put('/:id', requireRole('admin'), asyncHandler(controller.update));
roomRoutes.delete('/:id', requireRole('admin'), asyncHandler(controller.remove));
