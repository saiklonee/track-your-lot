import type {
  Board,
  FactoryRequest,
  FactorySummary,
} from '@track-your-lot/shared';
import type { ClientBase, Pool } from 'pg';
import { factoryNotFound } from '../errors.ts';

export async function listFactories(db: Pool) {
  const { rows } = await db.query<FactorySummary>(
    `select factories.id, factories.name, city,
            owner.name as "ownerName", owner.face as "ownerFace",
            (select count(*)::int from lots
             where lots.factory_id = factories.id) as "lotCount"
     from factories
     join people owner on owner.factory_id = factories.id and owner.role = 'owner'
     order by factories.id`,
  );
  return rows;
}

export async function findFactory(db: Pool, factoryId: number) {
  const { rows } = await db.query<Board['factory']>(
    'select id, name, city from factories where id = $1',
    [factoryId],
  );
  return rows[0];
}

/**
 * Holds the factory until the transaction ends. Moves take a "share" lock, so
 * they can run side by side. A change of the steps takes an "update" lock, so it
 * waits for all moves, and new moves wait for it.
 */
export async function lockFactory(
  client: ClientBase,
  factoryId: number,
  lock: 'share' | 'update',
) {
  const { rowCount } = await client.query(
    lock === 'share'
      ? 'select from factories where id = $1 for share'
      : 'select from factories where id = $1 for update',
    [factoryId],
  );
  if (!rowCount) throw factoryNotFound();
}

export async function updateFactory(
  db: Pool,
  factoryId: number,
  { name, city }: FactoryRequest,
) {
  const { rowCount } = await db.query(
    'update factories set name = $2, city = $3 where id = $1',
    [factoryId, name, city],
  );
  return rowCount === 1;
}
