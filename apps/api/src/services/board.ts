import { countTotals } from '@track-your-lot/shared';
import type { Pool } from 'pg';
import { factoryNotFound, lotNotFound } from '../errors.ts';
import { findFactory } from '../queries/factories.ts';
import { findLot, listLots, listMoves } from '../queries/lots.ts';
import { listPeople } from '../queries/people.ts';
import { listStages } from '../queries/stages.ts';

/** Everything the board of one factory shows. */
export async function getBoard(pool: Pool, factoryId: number) {
  const [factory, stages, people, lots] = await Promise.all([
    findFactory(pool, factoryId),
    listStages(pool, factoryId),
    listPeople(pool, factoryId),
    listLots(pool, factoryId),
  ]);
  if (!factory) throw factoryNotFound();
  return { factory, stages, people, lots, totals: countTotals(lots) };
}

/** One lot with its history. */
export async function getLot(pool: Pool, factoryId: number, lotId: number) {
  const [lot, stages, history] = await Promise.all([
    findLot(pool, factoryId, lotId),
    listStages(pool, factoryId),
    listMoves(pool, factoryId, lotId),
  ]);
  if (!lot) throw lotNotFound();
  return { ...lot, stages, history };
}
