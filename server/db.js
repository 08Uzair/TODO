import { Pool } from 'pg';

export const pool = new Pool({
  connectionString:
    process.env.DATABASE_URL ??
    'postgresql://todo:todo@localhost:5432/todo_app',
});

pool.on('error', (error) => {
  console.error('Unexpected PostgreSQL pool error:', error);
});
