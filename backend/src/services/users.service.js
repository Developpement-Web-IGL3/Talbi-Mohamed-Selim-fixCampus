import { pool } from '../db.js';
import { HttpError } from '../utils/http-error.js';

const roles = ['member', 'technician', 'admin'];
const fields = 'id, name, email, role, created_at AS "createdAt"';
const idValue = (value) => /^\d+$/.test(String(value)) && Number(value) > 0 ? Number(value) : null;
export async function listUsers() { const result = await pool.query(`SELECT ${fields} FROM users ORDER BY name, id`); return result.rows; }
export async function getUser(id) {
  const userId = idValue(id); if (!userId) throw new HttpError('User id must be a positive integer', 400);
  const result = await pool.query(`SELECT ${fields} FROM users WHERE id=$1`, [userId]);
  if (!result.rowCount) throw new HttpError('User not found', 404);
  return result.rows[0];
}
export async function updateUser(id, input, actor) {
  const current = await getUser(id);
  if (!input || typeof input !== 'object' || Array.isArray(input) || !roles.includes(input.role)) throw new HttpError('role must be member, technician, or admin', 400);
  if (current.id === actor.id && input.role !== 'admin') throw new HttpError('You cannot remove your own admin role', 400);
  const result = await pool.query(`UPDATE users SET role=$1 WHERE id=$2 RETURNING ${fields}`, [input.role, current.id]); return result.rows[0];
}
export async function deleteUser(id, actor) {
  const current = await getUser(id);
  if (current.id === actor.id) throw new HttpError('You cannot delete your own account', 400);
  try { await pool.query('DELETE FROM users WHERE id=$1', [current.id]); }
  catch (error) { if (error.code === '23503') throw new HttpError('This user is still referenced by tickets or interventions', 409); throw error; }
}
