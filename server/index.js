import 'dotenv/config';
import { createApp } from './app.js';
import { pool } from './db.js';

const port = Number(process.env.PORT ?? 3001);

async function waitForDatabase() {
  for (let attempt = 1; attempt <= 30; attempt += 1) {
    try {
      await pool.query('SELECT 1');
      return;
    } catch (error) {
      if (attempt === 30) throw error;
      console.info(`Waiting for PostgreSQL (${attempt}/30)...`);
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }
  }
}

await waitForDatabase();

const app = createApp(pool);
const server = app.listen(port, () => {
  console.info(`Todo API listening at http://localhost:${port}`);
});

async function shutdown() {
  server.close(async () => {
    await pool.end();
    process.exit(0);
  });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
