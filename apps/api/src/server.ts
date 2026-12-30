import pg from 'pg';
import { createApp } from './app.ts';
import { readEnv } from './env.ts';

let env;
try {
  env = readEnv(process.env);
} catch (error) {
  console.error((error as Error).message);
  process.exit(1);
}

const pool = new pg.Pool({
  connectionString: env.DATABASE_URL,
  connectionTimeoutMillis: 10_000,
  query_timeout: 10_000,
});
// Neon closes idle connections; without this listener that would crash the API.
pool.on('error', (error) => {
  console.error('Idle database connection closed:', error.message);
});

const { API_PORT } = env;
createApp(() => pool.query('select 1')).listen(API_PORT, (error) => {
  if (error) throw error;
  console.log(`API ready on http://localhost:${API_PORT}`);
});
