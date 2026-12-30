import { existsSync } from 'node:fs';
import type { Server } from 'node:http';
import path from 'node:path';
import { createApp } from '../../api/src/create-app.ts';
import { createTestSchema } from '../../api/test/test-schema.ts';

export const testApiPort = 4100;

/** Runs the real API on its own copy of the tables, so the tests never change the demo data. */
export default async function startTestApi() {
  const envFile = path.resolve(process.cwd(), '../../.env');
  if (existsSync(envFile)) process.loadEnvFile(envFile);
  const { DATABASE_URL } = process.env;
  if (!DATABASE_URL) {
    throw new Error('Missing environment variable: DATABASE_URL.');
  }

  const db = await createTestSchema(DATABASE_URL, 'browser_test');
  const server = await new Promise<Server>((resolve, reject) => {
    const started: Server = createApp(db.pool).listen(testApiPort, (error) =>
      error ? reject(error) : resolve(started),
    );
  });

  return async () => {
    server.closeAllConnections();
    await new Promise((resolve) => server.close(resolve));
    await db.remove();
  };
}
