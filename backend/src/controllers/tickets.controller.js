import * as tickets from '../services/tickets.service.js';
export const list = async (req, res) => res.json(await tickets.listTickets(req.user, req.query));
export const get = async (req, res) => res.json(await tickets.getTicket(req.params.id, req.user));
export const create = async (req, res) => res.status(201).json(await tickets.createTicket(req.body, req.user));
export const update = async (req, res) => res.json(await tickets.updateTicket(req.params.id, req.body, req.user));
export const remove = async (req, res) => { await tickets.deleteTicket(req.params.id, req.user); res.status(204).end(); };
export const status = async (req, res) => res.json(await tickets.changeTicketStatus(req.params.id, req.body?.status, req.user));
export const assign = async (req, res) => res.json(await tickets.assignTicket(req.params.id, req.body?.technician_id ?? req.body?.technicianId, req.user));
export const roomTickets = async (req, res) => res.json(await tickets.listRoomTickets(req.params.id, req.user));
