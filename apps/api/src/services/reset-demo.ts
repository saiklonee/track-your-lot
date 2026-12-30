import type { Pool } from 'pg';
import { reset } from '../../db/seed.ts';
import { resetTooSoon } from '../errors.ts';
import { inTransaction } from '../transaction.ts';

/** Puts the sample data back, at most once a minute for everyone together. */
export async function resetDemo(pool: Pool) {
  await inTransaction(pool, async (client) => {
    const { rowCount } = await client.query(
      `update demo set last_reset_at = now()
       where last_reset_at < now() - interval '1 minute'`,
    );
    if (!rowCount) throw resetTooSoon();
    await reset(client);
  });
}
