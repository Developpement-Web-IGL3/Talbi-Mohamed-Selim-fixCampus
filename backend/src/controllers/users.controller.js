import * as users from '../services/users.service.js';
export const list = async (_req, res) => res.json(await users.listUsers());
export const get = async (req, res) => res.json(await users.getUser(req.params.id));
export const update = async (req, res) => res.json(await users.updateUser(req.params.id, req.body, req.user));
export const remove = async (req, res) => { await users.deleteUser(req.params.id, req.user); res.status(204).end(); };
