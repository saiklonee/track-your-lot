import type { Pool, PoolClient } from 'pg';

/** Runs the work in one transaction: everything is saved, or nothing is. */
export async function inTransaction<T>(
  pool: Pool,
  work: (client: PoolClient) => Promise<T>,
): Promise<T> {
  // A transaction belongs to one connection, so all its queries use this client.
  const client = await pool.connect();
  try {
    await client.query('begin');
    const result = await work(client);
    await client.query('commit');
    return result;
  } catch (error) {
    await client.query('rollback');
    throw error;
  } finally {
    client.release();
  }
}
