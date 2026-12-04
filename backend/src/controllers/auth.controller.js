import { loginUser, registerUser } from '../services/auth.service.js';
export const register = async (req, res) => res.status(201).json(await registerUser(req.body));
export const login = async (req, res) => res.json(await loginUser(req.body));
export const getMe = (req, res) => res.json({ user: req.user });
