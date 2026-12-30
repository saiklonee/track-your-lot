import type { Person, PersonRequest } from '@track-your-lot/shared';
import type { ClientBase, Pool } from 'pg';

export async function listPeople(db: Pool | ClientBase, factoryId: number) {
  const { rows } = await db.query<Person>(
    `select id, name, role, face from people
     where factory_id = $1 order by id`,
    [factoryId],
  );
  return rows;
}

export async function insertPerson(
  client: ClientBase,
  factoryId: number,
  { name, role, face }: PersonRequest,
) {
  await client.query(
    'insert into people (factory_id, name, role, face) values ($1, $2, $3, $4)',
    [factoryId, name, role, face],
  );
}

export async function updatePerson(
  client: ClientBase,
  factoryId: number,
  personId: number,
  { name, role, face }: PersonRequest,
) {
  await client.query(
    `update people set name = $3, role = $4, face = $5
     where factory_id = $1 and id = $2`,
    [factoryId, personId, name, role, face],
  );
}

export async function deletePerson(
  client: ClientBase,
  factoryId: number,
  personId: number,
) {
  await client.query('delete from people where factory_id = $1 and id = $2', [
    factoryId,
    personId,
  ]);
}
