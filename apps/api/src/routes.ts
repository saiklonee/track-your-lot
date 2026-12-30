import { moveRequestSchema, type Health } from '@track-your-lot/shared';
import { Router } from 'express';
import type { Pool } from 'pg';
import { z } from 'zod';
import { invalidInput } from './errors.ts';
import { listFactories } from './queries/factories.ts';
import { getBoard, getLot } from './services/board.ts';
import { moveLot } from './services/move-lot.ts';
import { resetDemo } from './services/reset-demo.ts';

const idSchema = z.coerce.number().int().min(1).max(2_147_483_647);

/** Reads an id from the address. */
function readId(value: string) {
  const id = idSchema.safeParse(value);
  if (!id.success) throw invalidInput('This address is not right.');
  return id.data;
}

export function createRoutes(pool: Pool) {
  const routes = Router();

  routes.get('/health', async (_req, res) => {
    let health: Health = { status: 'ok', database: 'ok' };
    try {
      await pool.query('select 1');
    } catch (error) {
      console.error(
        'Database check failed:',
        error instanceof Error ? error.message : 'unknown error',
      );
      health = { status: 'error', database: 'error' };
    }
    res.status(health.status === 'ok' ? 200 : 503).json(health);
  });

  routes.get('/factories', async (_req, res) => {
    res.json(await listFactories(pool));
  });

  routes.get('/factories/:factoryId/board', async (req, res) => {
    res.json(await getBoard(pool, readId(req.params.factoryId)));
  });

  routes.get('/factories/:factoryId/lots/:lotId', async (req, res) => {
    const factoryId = readId(req.params.factoryId);
    res.json(await getLot(pool, factoryId, readId(req.params.lotId)));
  });

  routes.post('/factories/:factoryId/lots/:lotId/moves', async (req, res) => {
    const factoryId = readId(req.params.factoryId);
    const lotId = readId(req.params.lotId);
    const move = moveRequestSchema.safeParse(req.body);
    if (!move.success) {
      throw invalidInput('Enter a whole number of pieces, 0 or more.');
    }
    await moveLot(pool, factoryId, lotId, move.data);
    res.status(201).json(await getLot(pool, factoryId, lotId));
  });

  routes.post('/demo/reset', async (_req, res) => {
    await resetDemo(pool);
    res.json({ status: 'ok' });
  });

  return routes;
}
