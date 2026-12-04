import { Router } from 'express';
import { asyncHandler } from '../middleware/async-handler.js';
import { requireAuth } from '../middleware/require-auth.js';
import * as controller from '../controllers/tickets.controller.js';
import { list as listInterventions, createForTicket } from '../controllers/interventions.controller.js';
import { requireRole } from '../middleware/require-auth.js';

export const ticketRoutes = Router();
ticketRoutes.use(requireAuth);

/**
 * @openapi
 * /api/tickets:
 *   get:
 *     summary: List tickets visible to the signed-in user
 *     description: Members only receive their own tickets. Technicians and admins can filter all tickets.
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: query
 *         name: status
 *         schema: { type: string, enum: [open, in_progress, resolved, closed] }
 *       - in: query
 *         name: priority
 *         schema: { type: string, enum: [low, medium, high, critical] }
 *       - in: query
 *         name: room_id
 *         schema: { type: integer, minimum: 1 }
 *       - in: query
 *         name: mine
 *         schema: { type: boolean }
 *     responses:
 *       200: { description: Tickets returned. }
 *       400: { description: A filter is invalid. }
 *       401: { description: Authentication is required. }
 */
ticketRoutes.get('/', asyncHandler(controller.list));

/**
 * @openapi
 * /api/tickets:
 *   post:
 *     summary: Create a ticket for the signed-in user
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, description, priority]
 *             properties:
 *               title: { type: string, maxLength: 180 }
 *               description: { type: string }
 *               priority: { type: string, enum: [low, medium, high, critical] }
 *               room_id: { type: integer, nullable: true }
 *     responses:
 *       201: { description: Ticket created. }
 *       400: { description: Invalid ticket data; critical descriptions need 30 characters. }
 *       401: { description: Authentication is required. }
 */
ticketRoutes.post('/', asyncHandler(controller.create));

/** @openapi
 * /api/tickets/{id}:
 *   get:
 *     summary: Get a ticket by id
 *     security: [{ bearerAuth: [] }]
 *     parameters: [{ in: path, name: id, required: true, schema: { type: integer, minimum: 1 } }]
 *     responses:
 *       200: { description: Ticket returned. }
 *       400: { description: Invalid id. }
 *       401: { description: Authentication is required. }
 *       403: { description: A member tried to access another member's ticket. }
 *       404: { description: Ticket not found. }
 */
ticketRoutes.get('/:id', asyncHandler(controller.get));

/** @openapi
 * /api/tickets/{id}:
 *   put:
 *     summary: Update a ticket
 *     security: [{ bearerAuth: [] }]
 *     parameters: [{ in: path, name: id, required: true, schema: { type: integer } }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title: { type: string, maxLength: 180 }
 *               description: { type: string }
 *               priority: { type: string, enum: [low, medium, high, critical] }
 *               room_id: { type: integer, nullable: true }
 *     responses:
 *       200: { description: Ticket updated. }
 *       400: { description: Invalid ticket data. }
 *       401: { description: Authentication is required. }
 *       403: { description: A member tried to update another member's ticket. }
 *       404: { description: Ticket not found. }
 */
ticketRoutes.put('/:id', asyncHandler(controller.update));

/** @openapi
 * /api/tickets/{id}:
 *   delete:
 *     summary: Delete a ticket
 *     security: [{ bearerAuth: [] }]
 *     parameters: [{ in: path, name: id, required: true, schema: { type: integer } }]
 *     responses:
 *       204: { description: Ticket deleted. }
 *       400: { description: Invalid id. }
 *       401: { description: Authentication is required. }
 *       403: { description: A member tried to delete another member's ticket. }
 *       404: { description: Ticket not found. }
 */
ticketRoutes.delete('/:id', asyncHandler(controller.remove));

/** @openapi
 * /api/tickets/{id}/status:
 *   patch:
 *     summary: Move a ticket to the next workflow status
 *     description: Allowed transitions are open to in_progress, in_progress to resolved, and resolved to closed.
 *     security: [{ bearerAuth: [] }]
 *     parameters: [{ in: path, name: id, required: true, schema: { type: integer } }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { type: object, required: [status], properties: { status: { type: string, enum: [in_progress, resolved, closed] } } }
 *     responses:
 *       200: { description: Ticket status changed. }
 *       400: { description: Invalid or disallowed workflow transition. }
 *       401: { description: Authentication is required. }
 *       403: { description: Members cannot change status. }
 *       404: { description: Ticket not found. }
 */
ticketRoutes.patch('/:id/status', asyncHandler(controller.status));

/** @openapi
 * /api/tickets/{id}/assign:
 *   patch:
 *     summary: Assign a ticket to a technician
 *     security: [{ bearerAuth: [] }]
 *     parameters: [{ in: path, name: id, required: true, schema: { type: integer } }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { type: object, required: [technician_id], properties: { technician_id: { type: integer } } }
 *     responses:
 *       200: { description: Ticket assigned. }
 *       400: { description: Invalid technician id. }
 *       401: { description: Authentication is required. }
 *       403: { description: Only technicians and admins can assign tickets. }
 *       404: { description: Ticket or technician not found. }
 */
ticketRoutes.patch('/:id/assign', asyncHandler(controller.assign));

/** @openapi
 * /api/tickets/{id}/interventions:
 *   get:
 *     summary: List interventions for a ticket
 *     security: [{ bearerAuth: [] }]
 *     parameters: [{ in: path, name: id, required: true, schema: { type: integer } }]
 *     responses:
 *       200: { description: Interventions returned. }
 *       400: { description: Invalid ticket id. }
 *       401: { description: Authentication is required. }
 *       404: { description: Ticket not found. }
 *   post:
 *     summary: Add an intervention to a ticket
 *     security: [{ bearerAuth: [] }]
 *     parameters: [{ in: path, name: id, required: true, schema: { type: integer } }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { type: object, required: [comment], description: Admins must also provide technician_id; technician requests use their own id., properties: { comment: { type: string }, technician_id: { type: integer } } }
 *     responses:
 *       201: { description: Intervention added. }
 *       400: { description: Invalid intervention. }
 *       401: { description: Authentication is required. }
 *       403: { description: Only technicians and admins can add interventions. }
 *       404: { description: Ticket or technician not found. }
 */
ticketRoutes.get('/:id/interventions', requireRole('technician', 'admin'), asyncHandler(listInterventions));
ticketRoutes.post('/:id/interventions', requireRole('technician', 'admin'), asyncHandler(createForTicket));
