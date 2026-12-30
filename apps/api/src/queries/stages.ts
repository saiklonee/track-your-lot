import type { Stage, StageRequest } from '@track-your-lot/shared';
import type { ClientBase, Pool } from 'pg';

/** The stages of one factory, in order, each with its supervisor. */
export async function listStages(db: Pool | ClientBase, factoryId: number) {
  const { rows } = await db.query<Stage>(
    `select key, stages.name, icon,
            json_build_object('id', people.id, 'name', people.name,
                              'role', people.role, 'face', people.face) as supervisor
     from stages
     join people on people.id = stages.supervisor_id
     where stages.factory_id = $1 and position is not null
     order by position`,
    [factoryId],
  );
  return rows;
}

/** Puts a new stage at this position. The ones after it move up by one. */
export async function insertStage(
  client: ClientBase,
  factoryId: number,
  position: number,
  { name, icon, supervisorId }: StageRequest,
) {
  await client.query(
    `update stages set position = position + 1
     where factory_id = $1 and position >= $2`,
    [factoryId, position],
  );
  await client.query(
    `insert into stages (factory_id, key, name, icon, position, supervisor_id)
     values ($1, gen_random_uuid()::text, $2, $3, $4, $5)`,
    [factoryId, name, icon, position, supervisorId],
  );
}

export async function updateStage(
  client: ClientBase,
  factoryId: number,
  key: string,
  { name, icon, supervisorId }: StageRequest,
) {
  await client.query(
    `update stages set name = $3, icon = $4, supervisor_id = $5
     where factory_id = $1 and key = $2`,
    [factoryId, key, name, icon, supervisorId],
  );
}

/** Takes a stage out of the list. The row stays, because old moves point to it. */
export async function retireStage(
  client: ClientBase,
  factoryId: number,
  key: string,
  position: number,
) {
  await client.query(
    `update stages set position = null, supervisor_id = null
     where factory_id = $1 and key = $2`,
    [factoryId, key],
  );
  await client.query(
    `update stages set position = position - 1
     where factory_id = $1 and position > $2`,
    [factoryId, position],
  );
}

export async function stageIsEmpty(
  client: ClientBase,
  factoryId: number,
  key: string,
) {
  const { rowCount } = await client.query(
    'select from lots where factory_id = $1 and current_stage = $2 limit 1',
    [factoryId, key],
  );
  return rowCount === 0;
}
