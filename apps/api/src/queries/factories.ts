import type { Board, FactorySummary, Stage } from '@track-your-lot/shared';
import type { ClientBase, Pool } from 'pg';

export async function listFactories(db: Pool) {
  const { rows } = await db.query<FactorySummary>(
    `select factories.id, name, city, owner_name as "ownerName",
            count(lots.id)::int as "lotCount"
     from factories
     left join lots on lots.factory_id = factories.id
     group by factories.id
     order by factories.id`,
  );
  return rows;
}

export async function findFactory(db: Pool, factoryId: number) {
  const { rows } = await db.query<Board['factory']>(
    `select id, name, city, owner_name as "ownerName"
     from factories where id = $1`,
    [factoryId],
  );
  return rows[0];
}

export async function listSupervisors(db: Pool, factoryId: number) {
  const { rows } = await db.query<Board['supervisors'][number]>(
    'select stage, name from supervisors where factory_id = $1 order by stage',
    [factoryId],
  );
  return rows;
}

export async function findSupervisor(
  db: ClientBase,
  factoryId: number,
  stage: Stage,
) {
  const { rows } = await db.query<{ name: string }>(
    'select name from supervisors where factory_id = $1 and stage = $2',
    [factoryId, stage],
  );
  return rows[0]?.name;
}
