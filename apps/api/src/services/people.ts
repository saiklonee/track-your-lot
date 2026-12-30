import type { FactoryRequest, PersonRequest } from '@track-your-lot/shared';
import type { Pool } from 'pg';
import {
  factoryNotFound,
  ownerMustStay,
  personIsBusy,
  personNotFound,
  tooManyPeople,
} from '../errors.ts';
import { lockFactory, updateFactory } from '../queries/factories.ts';
import {
  deletePerson,
  insertPerson,
  listPeople,
  updatePerson,
} from '../queries/people.ts';
import { listStages } from '../queries/stages.ts';
import { inTransaction } from '../transaction.ts';

/** Anyone can use the demo, so keep the list at a size that a page can show. */
const mostPeople = 40;

export async function changeFactory(
  pool: Pool,
  factoryId: number,
  request: FactoryRequest,
) {
  if (!(await updateFactory(pool, factoryId, request))) throw factoryNotFound();
}

export async function addPerson(
  pool: Pool,
  factoryId: number,
  request: PersonRequest,
) {
  await inTransaction(pool, async (client) => {
    await lockFactory(client, factoryId, 'update');
    if (request.role === 'owner') throw ownerMustStay();
    const people = await listPeople(client, factoryId);
    if (people.length >= mostPeople) throw tooManyPeople(mostPeople);
    await insertPerson(client, factoryId, request);
  });
}

export async function changePerson(
  pool: Pool,
  factoryId: number,
  personId: number,
  request: PersonRequest,
) {
  await inTransaction(pool, async (client) => {
    await lockFactory(client, factoryId, 'update');
    const people = await listPeople(client, factoryId);
    const person = people.find((p) => p.id === personId);
    if (!person) throw personNotFound();
    const wasOwner = person.role === 'owner';
    if (wasOwner !== (request.role === 'owner')) throw ownerMustStay();
    await updatePerson(client, factoryId, personId, request);
  });
}

export async function removePerson(
  pool: Pool,
  factoryId: number,
  personId: number,
) {
  await inTransaction(pool, async (client) => {
    await lockFactory(client, factoryId, 'update');
    const people = await listPeople(client, factoryId);
    const person = people.find((p) => p.id === personId);
    if (!person) throw personNotFound();
    if (person.role === 'owner') throw ownerMustStay();
    const stages = await listStages(client, factoryId);
    if (stages.some((stage) => stage.supervisor.id === personId)) {
      throw personIsBusy();
    }
    await deletePerson(client, factoryId, personId);
  });
}
