import { existsSync } from 'node:fs';
import path from 'node:path';
import pg from 'pg';
import { refuseOnLive, reset } from '../db/seed.ts';

const envFile = path.join(import.meta.dirname, '../../../.env');
if (existsSync(envFile)) process.loadEnvFile(envFile);

export function readDatabaseUrl() {
  const { DATABASE_URL } = process.env;
  if (!DATABASE_URL) {
    throw new Error(
      'Missing environment variable: DATABASE_URL. See .env.example.',
    );
  }
  return DATABASE_URL;
}

/**
 * Gives a test fresh sample data inside a transaction, and never commits it.
 * So the tests can use the dev database without changing what is in it.
 */
export async function withSampleData(
  work: (client: pg.Client) => Promise<void>,
) {
  const client = new pg.Client({
    connectionString: readDatabaseUrl(),
    connectionTimeoutMillis: 10_000,
  });
  try {
    await client.connect();
    await client.query('begin');
    await refuseOnLive(client);
    await reset(client);
    await work(client);
  } finally {
    // Closing without "commit" undoes everything, also when a test fails.
    await client.end();
  }
}
