import 'dotenv/config';
import { app } from './app.js';
import { pool } from './db.js';
import { checkDatabaseConnection, initializeDemoAccounts } from './services/database.service.js';

const port = Number(process.env.API_PORT || 5000);

async function start() {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw new Error('Set JWT_SECRET to a private value with at least 32 characters in .env');
  }
  await checkDatabaseConnection();
  await initializeDemoAccounts();
  const server = app.listen(port, '0.0.0.0', () => console.log(`FixIt Campus API listening on port ${port}`));

  for (const signal of ['SIGINT', 'SIGTERM']) {
    process.on(signal, () => server.close(async () => { await pool.end(); process.exit(0); }));
  }
}

start().catch(async (error) => {
  console.error('Could not start the FixIt Campus API:', error.message);
  await pool.end();
  process.exitCode = 1;
});
