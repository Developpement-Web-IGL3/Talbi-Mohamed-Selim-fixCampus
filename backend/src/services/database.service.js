import { pool } from '../db.js';

export async function checkDatabaseConnection() {
  try {
    await pool.query('SELECT 1');
  } catch {
    const error = new Error('Database is unavailable');
    error.code = 'DATABASE_UNAVAILABLE';
    throw error;
  }
}

export async function initializeDemoAccounts() {
  const demoHash = '$2b$10$VtzQl/dQrE92HZNqG/1uXOIBPKxOmf4a6XWWiXwdxcCVEZndzZee2';
  const previousDemoHash = '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy';
  await pool.query(
    `UPDATE users SET password_hash=$1
     WHERE email = ANY($2::text[]) AND (password_hash IS NULL OR password_hash=$3)`,
    [demoHash, ['admin@fixit-campus.test', 'technician@fixit-campus.test', 'member@fixit-campus.test'], previousDemoHash]
  );
}
