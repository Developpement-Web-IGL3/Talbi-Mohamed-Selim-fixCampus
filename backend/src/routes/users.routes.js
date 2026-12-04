import { Router } from 'express';
import { asyncHandler } from '../middleware/async-handler.js';
import { requireAuth, requireRole } from '../middleware/require-auth.js';
import * as controller from '../controllers/users.controller.js';

export const userRoutes = Router();
userRoutes.use(requireAuth, requireRole('admin'));
/** @openapi
 * /api/users:
 *   get:
 *     summary: List users (admin only)
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Public user records returned. }
 *       401: { description: Authentication is required. }
 *       403: { description: Admin role is required. }
 */
userRoutes.get('/', asyncHandler(controller.list));
/** @openapi
 * /api/users/{id}:
 *   get:
 *     summary: Get a user (admin only)
 *     security: [{ bearerAuth: [] }]
 *     parameters: [{ in: path, name: id, required: true, schema: { type: integer } }]
 *     responses:
 *       200: { description: User returned. }
 *       400: { description: Invalid id. }
 *       401: { description: Authentication is required. }
 *       403: { description: Admin role is required. }
 *       404: { description: User not found. }
 *   put:
 *     summary: Change a user's role (admin only)
 *     security: [{ bearerAuth: [] }]
 *     parameters: [{ in: path, name: id, required: true, schema: { type: integer } }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { type: object, required: [role], properties: { role: { type: string, enum: [member, technician, admin] } } }
 *     responses:
 *       200: { description: User role updated. }
 *       400: { description: Invalid role or unsafe self-demotion. }
 *       401: { description: Authentication is required. }
 *       403: { description: Admin role is required. }
 *       404: { description: User not found. }
 *   delete:
 *     summary: Delete a user (admin only)
 *     security: [{ bearerAuth: [] }]
 *     parameters: [{ in: path, name: id, required: true, schema: { type: integer } }]
 *     responses:
 *       204: { description: User deleted. }
 *       400: { description: Invalid id or attempt to delete own account. }
 *       401: { description: Authentication is required. }
 *       403: { description: Admin role is required. }
 *       404: { description: User not found. }
 *       409: { description: User is referenced by existing records. }
 */
userRoutes.get('/:id', asyncHandler(controller.get));
userRoutes.put('/:id', asyncHandler(controller.update));
userRoutes.delete('/:id', asyncHandler(controller.remove));
