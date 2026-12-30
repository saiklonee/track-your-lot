import type { Health } from '@track-your-lot/shared';
import express from 'express';

export function createApp(checkDatabase: () => Promise<unknown>) {
  const app = express();

  app.get('/api/health', async (_req, res) => {
    let health: Health = { status: 'ok', database: 'ok' };
    try {
      await checkDatabase();
    } catch (error) {
      console.error(
        'Database check failed:',
        error instanceof Error ? error.message : 'unknown error',
      );
      health = { status: 'error', database: 'error' };
    }
    res.status(health.status === 'ok' ? 200 : 503).json(health);
  });

  return app;
}
