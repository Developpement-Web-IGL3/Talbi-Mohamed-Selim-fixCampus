import { pool } from '../db.js';
import { HttpError } from '../utils/http-error.js';
import { toId } from '../utils/to-id.js';

const priorities = ['low', 'medium', 'high', 'critical'];
const statuses = ['open', 'in_progress', 'resolved', 'closed'];
// Names are joined in so every role can show them (members cannot read /api/users).
const selectTickets = `SELECT t.id, t.title, t.description, t.priority, t.status, t.created_at AS "createdAt",
  t.room_id AS "roomId", r.name AS "roomName", t.author_id AS "authorId", a.name AS "authorName",
  t.technician_id AS "technicianId", tech.name AS "technicianName"
  FROM tickets t
  JOIN users a ON a.id = t.author_id
  LEFT JOIN rooms r ON r.id = t.room_id
  LEFT JOIN users tech ON tech.id = t.technician_id`;
async function findTicket(id) {
  const result = await pool.query(`${selectTickets} WHERE t.id = $1`, [id]);
  return result.rows[0];
}
function validateTicket(input, partial = false) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new HttpError('A JSON object is required', 400);
  const data = {};
  if (!partial || 'title' in input) {
    if (typeof input.title !== 'string' || !input.title.trim() || input.title.trim().length > 180) throw new HttpError('Title is required and must be at most 180 characters', 400);
    data.title = input.title.trim();
  }
  if (!partial || 'description' in input) {
    if (typeof input.description !== 'string') throw new HttpError('Description must be text', 400);
    data.description = input.description.trim();
  }
  if (!partial || 'priority' in input) {
    if (!priorities.includes(input.priority)) throw new HttpError('Priority must be low, medium, high, or critical', 400);
    data.priority = input.priority;
  }
  if (!partial || 'room_id' in input || 'roomId' in input) {
    const room = input.room_id ?? input.roomId ?? null;
    if (room !== null && !toId(room)) throw new HttpError('Room id must be a positive integer or null', 400);
    data.roomId = room === null ? null : Number(room);
  }
  const priority = data.priority ?? input.priority;
  const description = data.description ?? input.description;
  if (priority === 'critical' && (typeof description !== 'string' || description.trim().length < 30)) {
    throw new HttpError('Critical tickets require a description of at least 30 characters', 400);
  }
  return data;
}
export async function listTickets(user, filters = {}) {
  const values = []; const clauses = [];
  if (user.role === 'member' || filters.mine === 'true') { values.push(user.id); clauses.push(`t.author_id = $${values.length}`); }
  if (filters.status) { if (!statuses.includes(filters.status)) throw new HttpError('Invalid ticket status', 400); values.push(filters.status); clauses.push(`t.status = $${values.length}`); }
  if (filters.priority) { if (!priorities.includes(filters.priority)) throw new HttpError('Invalid ticket priority', 400); values.push(filters.priority); clauses.push(`t.priority = $${values.length}`); }
  if (filters.room_id !== undefined) { const id = toId(filters.room_id); if (!id) throw new HttpError('room_id must be a positive integer', 400); values.push(id); clauses.push(`t.room_id = $${values.length}`); }
  const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
  const result = await pool.query(`${selectTickets} ${where} ORDER BY t.created_at DESC, t.id DESC`, values);
  return result.rows;
}

export async function getTicket(id, user) {
  const ticketId = toId(id); if (!ticketId) throw new HttpError('Ticket id must be a positive integer', 400);
  const ticket = await findTicket(ticketId); if (!ticket) throw new HttpError('Ticket not found', 404);
  if (user.role === 'member' && ticket.authorId !== user.id) throw new HttpError('You can only access your own tickets', 403);
  return ticket;
}

export async function createTicket(input, user) {
  const data = validateTicket(input);
  const result = await pool.query('INSERT INTO tickets (title, description, priority, room_id, author_id) VALUES ($1, $2, $3, $4, $5) RETURNING id',
    [data.title, data.description, data.priority, data.roomId, user.id]);
  return findTicket(result.rows[0].id);
}

export async function updateTicket(id, input, user) {
  const current = await getTicket(id, user); const data = validateTicket(input, true);
  const merged = { title: current.title, description: current.description, priority: current.priority, roomId: current.roomId, ...data };
  validateTicket({ title: merged.title, description: merged.description, priority: merged.priority, room_id: merged.roomId });
  await pool.query('UPDATE tickets SET title=$1, description=$2, priority=$3, room_id=$4 WHERE id=$5',
    [merged.title, merged.description, merged.priority, merged.roomId, current.id]);
  return findTicket(current.id);
}

export async function deleteTicket(id, user) {
  const current = await getTicket(id, user);
  await pool.query('DELETE FROM tickets WHERE id = $1', [current.id]);
}

export async function changeTicketStatus(id, status, user) {
  const current = await getTicket(id, user);
  if (user.role === 'member') throw new HttpError('Only technicians and admins can change ticket status', 403);
  if (!statuses.includes(status)) throw new HttpError('Invalid ticket status', 400);
  if (statuses.indexOf(status) !== statuses.indexOf(current.status) + 1) throw new HttpError('Ticket status can only move to the next workflow step', 400);
  if (status === 'in_progress' && current.technicianId && user.role === 'technician' && current.technicianId !== user.id) {
    throw new HttpError('This ticket is assigned to another technician', 403);
  }
  if (status === 'in_progress' && user.role === 'technician') {
    await pool.query('UPDATE tickets SET status=$1, technician_id=$2 WHERE id=$3', [status, user.id, current.id]);
  } else {
    await pool.query('UPDATE tickets SET status=$1 WHERE id=$2', [status, current.id]);
  }
  return findTicket(current.id);
}

export async function assignTicket(id, technicianId, user) {
  const current = await getTicket(id, user);
  if (!['technician', 'admin'].includes(user.role)) throw new HttpError('Only technicians and admins can assign tickets', 403);
  const targetId = toId(technicianId); if (!targetId) throw new HttpError('technician_id must be a positive integer', 400);
  if (user.role === 'technician' && targetId !== user.id) throw new HttpError('Technicians can only assign tickets to themselves', 403);
  const target = await pool.query("SELECT id FROM users WHERE id=$1 AND role='technician'", [targetId]);
  if (!target.rowCount) throw new HttpError('Technician not found', 404);
  await pool.query('UPDATE tickets SET technician_id=$1 WHERE id=$2', [targetId, current.id]);
  return findTicket(current.id);
}

export async function listRoomTickets(roomId, user) {
  const id = toId(roomId); if (!id) throw new HttpError('Room id must be a positive integer', 400);
  const room = await pool.query('SELECT 1 FROM rooms WHERE id=$1', [id]);
  if (!room.rowCount) throw new HttpError('Room not found', 404);
  return listTickets(user, { room_id: String(id) });
}
