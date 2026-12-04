import * as interventions from '../services/interventions.service.js';
export const list = async (req, res) => res.json(await interventions.listForTicket(req.params.id));
export const create = async (req, res) => res.status(201).json(await interventions.createIntervention(req.body, req.user));
export const createForTicket = async (req, res) => res.status(201).json(await interventions.createIntervention({ ...req.body, ticket_id: req.params.id }, req.user));
export const update = async (req, res) => res.json(await interventions.updateIntervention(req.params.id, req.body, req.user));
export const remove = async (req, res) => { await interventions.deleteIntervention(req.params.id, req.user); res.status(204).end(); };
