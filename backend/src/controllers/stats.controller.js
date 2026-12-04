import { getStatistics } from '../services/stats.service.js';
export const get = async (_req, res) => res.json(await getStatistics());
