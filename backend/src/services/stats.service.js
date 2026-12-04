import { pool } from '../db.js';

async function counts(query) {
  const result = await pool.query(query);
  return Object.fromEntries(result.rows.map(({ key, count }) => [key, Number(count)]));
}
export async function getStatistics() {
  const [byStatus, byPriority, byRoom] = await Promise.all([
    counts("SELECT status AS key, COUNT(*) AS count FROM tickets GROUP BY status"),
    counts("SELECT priority AS key, COUNT(*) AS count FROM tickets GROUP BY priority"),
    pool.query(`SELECT r.id, r.name, r.building, COUNT(t.id)::int AS count
      FROM rooms r LEFT JOIN tickets t ON t.room_id=r.id GROUP BY r.id ORDER BY r.building, r.name`)
  ]);
  return { byStatus, byPriority, byRoom: byRoom.rows };
}
