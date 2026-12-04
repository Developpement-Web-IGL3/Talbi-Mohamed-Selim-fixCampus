import { pool } from '../db.js';
import { HttpError } from '../utils/http-error.js';

const fields = 'id, ticket_id AS "ticketId", technician_id AS "technicianId", occurred_at AS "occurredAt", comment';
const idValue = (value) => /^\d+$/.test(String(value)) && Number(value) > 0 ? Number(value) : null;
function validate(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new HttpError('A JSON object is required', 400);
  const ticketId = input.ticket_id ?? input.ticketId ?? null;
  const technicianId = idValue(input.technician_id ?? input.technicianId);
  if (ticketId !== null && !idValue(ticketId)) throw new HttpError('ticket_id must be a positive integer or null', 400);
  if (!technicianId) throw new HttpError('technician_id must be a positive integer', 400);
  if (typeof input.comment !== 'string' || !input.comment.trim() || input.comment.trim().length > 5000) throw new HttpError('Comment is required and must be at most 5000 characters', 400);
  return { ticketId: ticketId === null ? null : Number(ticketId), technicianId, comment: input.comment.trim() };
}
export async function listForTicket(ticketId) {
  const id = idValue(ticketId); if (!id) throw new HttpError('Ticket id must be a positive integer', 400);
  const exists = await pool.query('SELECT 1 FROM tickets WHERE id=$1', [id]); if (!exists.rowCount) throw new HttpError('Ticket not found', 404);
  const result = await pool.query(`SELECT ${fields} FROM interventions WHERE ticket_id=$1 ORDER BY occurred_at DESC`, [id]); return result.rows;
}
export async function createIntervention(input, actor) {
  const technicianId = actor.role === 'technician' ? actor.id : (input.technician_id ?? input.technicianId);
  if (!technicianId) throw new HttpError('technician_id is required when an admin creates an intervention', 400);
  const data = validate({ ...input, technician_id: technicianId });
  if (data.ticketId !== null) { const ticket = await pool.query('SELECT 1 FROM tickets WHERE id=$1', [data.ticketId]); if (!ticket.rowCount) throw new HttpError('Ticket not found', 404); }
  const tech = await pool.query("SELECT 1 FROM users WHERE id=$1 AND role='technician'", [data.technicianId]); if (!tech.rowCount) throw new HttpError('Technician not found', 404);
  const result = await pool.query(`INSERT INTO interventions (ticket_id, technician_id, comment) VALUES ($1,$2,$3) RETURNING ${fields}`,
    [data.ticketId, data.technicianId, data.comment]); return result.rows[0];
}
export async function updateIntervention(id, input, actor) {
  const interventionId = idValue(id); if (!interventionId) throw new HttpError('Intervention id must be a positive integer', 400);
  const current = await pool.query(`SELECT ${fields} FROM interventions WHERE id=$1`, [interventionId]); if (!current.rowCount) throw new HttpError('Intervention not found', 404);
  if (actor.role === 'technician' && current.rows[0].technicianId !== actor.id) throw new HttpError('You can only edit your interventions', 403);
  const data = validate({ ...current.rows[0], ...input, technician_id: current.rows[0].technicianId });
  if (data.ticketId !== null) {
    const ticket = await pool.query('SELECT 1 FROM tickets WHERE id=$1', [data.ticketId]);
    if (!ticket.rowCount) throw new HttpError('Ticket not found', 404);
  }
  const result = await pool.query(`UPDATE interventions SET ticket_id=$1, comment=$2 WHERE id=$3 RETURNING ${fields}`,
    [data.ticketId, data.comment, interventionId]); return result.rows[0];
}
export async function deleteIntervention(id, actor) {
  const interventionId = idValue(id); if (!interventionId) throw new HttpError('Intervention id must be a positive integer', 400);
  const current = await pool.query('SELECT technician_id FROM interventions WHERE id=$1', [interventionId]); if (!current.rowCount) throw new HttpError('Intervention not found', 404);
  if (actor.role === 'technician' && Number(current.rows[0].technician_id) !== actor.id) throw new HttpError('You can only delete your interventions', 403);
  await pool.query('DELETE FROM interventions WHERE id=$1', [interventionId]);
}
