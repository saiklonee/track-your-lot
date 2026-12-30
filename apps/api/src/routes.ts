import {
  factoryRequestSchema,
  moveRequestSchema,
  newLotRequestSchema,
  newStageRequestSchema,
  personRequestSchema,
  stageRequestSchema,
  type Health,
} from '@track-your-lot/shared';
import { Router } from 'express';
import type { Pool } from 'pg';
import { z } from 'zod';
import { invalidInput } from './errors.ts';
import { listFactories } from './queries/factories.ts';
import { addLot } from './services/add-lot.ts';
import { getBoard, getLot } from './services/board.ts';
import { moveLot } from './services/move-lot.ts';
import {
  addPerson,
  changeFactory,
  changePerson,
  removePerson,
} from './services/people.ts';
import { resetDemo } from './services/reset-demo.ts';
import { addStage, changeStage, removeStage } from './services/stages.ts';

const idSchema = z.coerce.number().int().min(1).max(2_147_483_647);

/** Reads an id from the address. */
function readId(value: string) {
  const id = idSchema.safeParse(value);
  if (!id.success) throw invalidInput('This address is not right.');
  return id.data;
}

/** Checks what the browser sent. */
function readBody<T>(schema: z.ZodType<T>, body: unknown) {
  const read = schema.safeParse(body);
  if (!read.success) {
    throw invalidInput('Fill in every field, and keep the names short.');
  }
  return read.data;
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

  // Every change below answers with the whole board, so the page is right at once.
  routes.put('/factories/:factoryId', async (req, res) => {
    const factoryId = readId(req.params.factoryId);
    const factory = readBody(factoryRequestSchema, req.body);
    await changeFactory(pool, factoryId, factory);
    res.json(await getBoard(pool, factoryId));
  });

  routes.post('/factories/:factoryId/lots', async (req, res) => {
    const factoryId = readId(req.params.factoryId);
    await addLot(pool, factoryId, readBody(newLotRequestSchema, req.body));
    res.status(201).json(await getBoard(pool, factoryId));
  });

  routes.post('/factories/:factoryId/people', async (req, res) => {
    const factoryId = readId(req.params.factoryId);
    await addPerson(pool, factoryId, readBody(personRequestSchema, req.body));
    res.status(201).json(await getBoard(pool, factoryId));
  });

  routes.put('/factories/:factoryId/people/:personId', async (req, res) => {
    const factoryId = readId(req.params.factoryId);
    const person = readBody(personRequestSchema, req.body);
    await changePerson(pool, factoryId, readId(req.params.personId), person);
    res.json(await getBoard(pool, factoryId));
  });

  routes.delete('/factories/:factoryId/people/:personId', async (req, res) => {
    const factoryId = readId(req.params.factoryId);
    await removePerson(pool, factoryId, readId(req.params.personId));
    res.json(await getBoard(pool, factoryId));
  });

  routes.post('/factories/:factoryId/stages', async (req, res) => {
    const factoryId = readId(req.params.factoryId);
    await addStage(pool, factoryId, readBody(newStageRequestSchema, req.body));
    res.status(201).json(await getBoard(pool, factoryId));
  });

  routes.put('/factories/:factoryId/stages/:key', async (req, res) => {
    const factoryId = readId(req.params.factoryId);
    const stage = readBody(stageRequestSchema, req.body);
    await changeStage(pool, factoryId, req.params.key, stage);
    res.json(await getBoard(pool, factoryId));
  });

  routes.delete('/factories/:factoryId/stages/:key', async (req, res) => {
    const factoryId = readId(req.params.factoryId);
    await removeStage(pool, factoryId, req.params.key);
    res.json(await getBoard(pool, factoryId));
  });

  routes.post('/demo/reset', async (_req, res) => {
    await resetDemo(pool);
    res.json({ status: 'ok' });
  });

  return routes;
}
