import { pool } from '../db.js';
import { HttpError } from '../utils/http-error.js';

const fields = 'id, name, building, floor, equipment_type AS "equipmentType"';
const idValue = (value) => /^\d+$/.test(String(value)) && Number(value) > 0 ? Number(value) : null;
function validate(input, partial = false) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new HttpError('A JSON object is required', 400);
  const result = {};
  for (const [key, max] of [['name', 120], ['building', 120], ['equipment_type', 120]]) {
    const alias = key === 'equipment_type' ? 'equipmentType' : key;
    if (!partial || key in input || alias in input) {
      const value = input[key] ?? input[alias];
      if (typeof value !== 'string' || !value.trim() || value.trim().length > max) throw new HttpError(`${alias} is required and must be at most ${max} characters`, 400);
      result[key] = value.trim();
    }
  }
  if (!partial || 'floor' in input) {
    const floor = Number(input.floor);
    if (!Number.isInteger(floor) || floor < 0 || floor > 200) throw new HttpError('floor must be an integer from 0 to 200', 400);
    result.floor = floor;
  }
  return result;
}
export async function listRooms() { const result = await pool.query(`SELECT ${fields} FROM rooms ORDER BY building, floor, name`); return result.rows; }
export async function getRoom(id) {
  const roomId = idValue(id); if (!roomId) throw new HttpError('Room id must be a positive integer', 400);
  const result = await pool.query(`SELECT ${fields} FROM rooms WHERE id=$1`, [roomId]);
  if (!result.rowCount) throw new HttpError('Room not found', 404);
  return result.rows[0];
}
export async function createRoom(input) {
  const data = validate(input);
  const result = await pool.query(`INSERT INTO rooms (name, building, floor, equipment_type) VALUES ($1,$2,$3,$4) RETURNING ${fields}`,
    [data.name, data.building, data.floor, data.equipment_type]); return result.rows[0];
}
export async function updateRoom(id, input) {
  const current = await getRoom(id); const data = validate(input, true);
  const merged = { name: current.name, building: current.building, floor: current.floor, equipment_type: current.equipmentType, ...data };
  const result = await pool.query(`UPDATE rooms SET name=$1, building=$2, floor=$3, equipment_type=$4 WHERE id=$5 RETURNING ${fields}`,
    [merged.name, merged.building, merged.floor, merged.equipment_type, current.id]); return result.rows[0];
}
export async function deleteRoom(id) {
  const room = await getRoom(id);
  const tickets = await pool.query('SELECT 1 FROM tickets WHERE room_id=$1 LIMIT 1', [room.id]);
  if (tickets.rowCount) throw new HttpError('A room with tickets cannot be deleted', 409);
  await pool.query('DELETE FROM rooms WHERE id=$1', [room.id]);
}
