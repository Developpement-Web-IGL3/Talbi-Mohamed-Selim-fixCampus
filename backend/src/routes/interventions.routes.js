import { Router } from 'express';
import { asyncHandler } from '../middleware/async-handler.js';
import { requireAuth, requireRole } from '../middleware/require-auth.js';
import * as controller from '../controllers/interventions.controller.js';

export const interventionRoutes = Router();
interventionRoutes.use(requireAuth, requireRole('technician', 'admin'));
/** @openapi
 * /api/interventions/{id}:
 *   put:
 *     summary: Update an intervention (technicians may edit their own)
 *     security: [{ bearerAuth: [] }]
 *     parameters: [{ in: path, name: id, required: true, schema: { type: integer } }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { type: object, properties: { ticket_id: { type: integer, nullable: true }, comment: { type: string } } }
 *     responses:
 *       200: { description: Intervention updated. }
 *       400: { description: Invalid id or intervention data. }
 *       401: { description: Authentication is required. }
 *       403: { description: A technician tried to edit another technician's intervention. }
 *       404: { description: Intervention not found. }
 *   delete:
 *     summary: Delete an intervention (technicians may delete their own)
 *     security: [{ bearerAuth: [] }]
 *     parameters: [{ in: path, name: id, required: true, schema: { type: integer } }]
 *     responses:
 *       204: { description: Intervention deleted. }
 *       400: { description: Invalid id. }
 *       401: { description: Authentication is required. }
 *       403: { description: A technician tried to delete another technician's intervention. }
 *       404: { description: Intervention not found. }
 */
interventionRoutes.put('/:id', asyncHandler(controller.update));
interventionRoutes.delete('/:id', asyncHandler(controller.remove));
