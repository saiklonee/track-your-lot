// The database commands: node db/run.ts migrate | seed | reset
import pg from 'pg';
import { readEnv } from '../src/env.ts';
import { migrate } from './migrate.ts';
import { refuseOnLive, reset, seed } from './seed.ts';

async function run(command: string | undefined, client: pg.Client) {
  if (command === 'migrate') {
    const names = await migrate(client);
    return names.length
      ? `Applied ${names.join(', ')}`
      : 'Nothing new to apply';
  }
  if (command !== 'seed' && command !== 'reset') {
    throw new Error('Use migrate, seed or reset.');
  }

  // Leaving without "commit" undoes everything, because the connection closes.
  await client.query('begin');
  if (command === 'reset') {
    await refuseOnLive(client);
    await reset(client);
  } else {
    const { rowCount } = await client.query('select 1 from factories limit 1');
    if (rowCount) throw new Error('There is data already. Use db:reset.');
    await seed(client);
  }
  await client.query('commit');
  return 'The sample data is in place';
}

try {
  const client = new pg.Client({
    // Neon wants migrations on the direct connection, not the pooled one.
    connectionString: readEnv(process.env).DATABASE_URL.replace(
      '-pooler.',
      '.',
    ),
    connectionTimeoutMillis: 10_000,
  });
  try {
    await client.connect();
    console.log(await run(process.argv[2], client));
  } finally {
    await client.end();
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : 'Unknown error');
  process.exitCode = 1;
}
