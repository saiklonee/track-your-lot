import {
  lastStage,
  mostStages,
  type NewStageRequest,
  type Stage,
  type StageRequest,
} from '@track-your-lot/shared';
import type { ClientBase, Pool } from 'pg';
import {
  nameTaken,
  personNotFound,
  stageHasLots,
  stageMustStay,
  stageNotFound,
  tooManyStages,
} from '../errors.ts';
import { lockFactory } from '../queries/factories.ts';
import { listPeople } from '../queries/people.ts';
import {
  insertStage,
  listStages,
  retireStage,
  stageIsEmpty,
  updateStage,
} from '../queries/stages.ts';
import { inTransaction } from '../transaction.ts';

/** Reads the stages and holds the factory, so that no lot moves meanwhile. */
async function holdStages(client: ClientBase, factoryId: number) {
  await lockFactory(client, factoryId, 'update');
  return listStages(client, factoryId);
}

function indexOf(stages: Stage[], key: string) {
  const index = stages.findIndex((stage) => stage.key === key);
  if (index < 0) throw stageNotFound();
  return index;
}

async function checkStage(
  client: ClientBase,
  factoryId: number,
  others: Stage[],
  { name, supervisorId }: StageRequest,
) {
  const same = (other: Stage) =>
    other.name.toLowerCase() === name.toLowerCase();
  if (others.some(same)) throw nameTaken(name);
  const people = await listPeople(client, factoryId);
  if (!people.some((person) => person.id === supervisorId)) {
    throw personNotFound();
  }
}

export async function addStage(
  pool: Pool,
  factoryId: number,
  request: NewStageRequest,
) {
  await inTransaction(pool, async (client) => {
    const stages = await holdStages(client, factoryId);
    if (stages.length >= mostStages) throw tooManyStages(mostStages);
    const index = indexOf(stages, request.before);
    await checkStage(client, factoryId, stages, request);
    await insertStage(client, factoryId, index + 1, request);
  });
}

export async function changeStage(
  pool: Pool,
  factoryId: number,
  key: string,
  request: StageRequest,
) {
  await inTransaction(pool, async (client) => {
    const stages = await holdStages(client, factoryId);
    indexOf(stages, key);
    const others = stages.filter((stage) => stage.key !== key);
    await checkStage(client, factoryId, others, request);
    await updateStage(client, factoryId, key, request);
  });
}

export async function removeStage(pool: Pool, factoryId: number, key: string) {
  await inTransaction(pool, async (client) => {
    const stages = await holdStages(client, factoryId);
    const index = indexOf(stages, key);
    if (key === lastStage || stages.length <= 2) throw stageMustStay();
    if (!(await stageIsEmpty(client, factoryId, key))) throw stageHasLots();
    await retireStage(client, factoryId, key, index + 1);
  });
}
