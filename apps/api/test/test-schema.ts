import pg from 'pg';
import { migrate } from '../db/migrate.ts';
import { refuseOnLive, seed } from '../db/seed.ts';

/**
 * Makes a separate set of tables, inside the same database, for tests that have
 * to save for real. Postgres calls this a schema. The normal tables stay untouched.
 */
export async function createTestSchema(databaseUrl: string, name: string) {
  const pool = new pg.Pool({
    // Only the direct connection remembers which schema to use.
    connectionString: databaseUrl.replace('-pooler.', '.'),
    options: `-c search_path=${name}`,
    connectionTimeoutMillis: 10_000,
  });
  const drop = () => pool.query(`drop schema if exists ${name} cascade`);

  const client = await pool.connect();
  try {
    await refuseOnLive(client);
    await drop();
    await client.query(`create schema ${name}`);
    await migrate(client);
    await client.query('begin');
    await seed(client);
    await client.query('commit');
  } finally {
    client.release();
  }

  return {
    pool,
    remove: async () => {
      await drop();
      await pool.end();
    },
  };
}
