import * as rooms from '../services/rooms.service.js';
export const list = async (_req, res) => res.json(await rooms.listRooms());
export const get = async (req, res) => res.json(await rooms.getRoom(req.params.id));
export const create = async (req, res) => res.status(201).json(await rooms.createRoom(req.body));
export const update = async (req, res) => res.json(await rooms.updateRoom(req.params.id, req.body));
export const remove = async (req, res) => { await rooms.deleteRoom(req.params.id); res.status(204).end(); };
