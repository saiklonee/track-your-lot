import { countTotals } from '@track-your-lot/shared';
import type { Pool } from 'pg';
import { factoryNotFound, lotNotFound } from '../errors.ts';
import { findFactory, listSupervisors } from '../queries/factories.ts';
import { findLot, listLots, listMoves } from '../queries/lots.ts';

/** Everything the board of one factory shows. */
export async function getBoard(pool: Pool, factoryId: number) {
  const [factory, supervisors, lots] = await Promise.all([
    findFactory(pool, factoryId),
    listSupervisors(pool, factoryId),
    listLots(pool, factoryId),
  ]);
  if (!factory) throw factoryNotFound();
  return { factory, supervisors, lots, totals: countTotals(lots) };
}

/** One lot with its history. */
export async function getLot(pool: Pool, factoryId: number, lotId: number) {
  const [lot, history] = await Promise.all([
    findLot(pool, factoryId, lotId),
    listMoves(pool, factoryId, lotId),
  ]);
  if (!lot) throw lotNotFound();
  return { ...lot, history };
}
