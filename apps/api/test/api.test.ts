import {
  boardSchema,
  factorySummarySchema,
  lotDetailSchema,
  type Lot,
} from '@track-your-lot/shared';
import request from 'supertest';
import { afterAll, beforeAll, expect, test, vi } from 'vitest';
import { createApp } from '../src/create-app.ts';
import { readDatabaseUrl } from './test-database.ts';
import { createTestSchema } from './test-schema.ts';

let db: Awaited<ReturnType<typeof createTestSchema>>;
let app: ReturnType<typeof createApp>;

beforeAll(async () => {
  db = await createTestSchema(readDatabaseUrl(), 'api_test');
  app = createApp(db.pool);
}, 60_000);

afterAll(() => db?.remove());

// The ids come from the sample data: Marigold is 1, Kite is 2, Lot 101 is 6.
const get = (path: string) => request(app).get(`/api${path}`);
const move = (lotId: number, body: object, factoryId = 1) =>
  request(app)
    .post(`/api/factories/${factoryId}/lots/${lotId}/moves`)
    .send(body);
const countMoves = async (lotId: number) => {
  const { rows } = await db.pool.query(
    'select count(*)::int as count from moves where lot_id = $1',
    [lotId],
  );
  return rows[0].count;
};

test('lists the factories with their number of lots', async () => {
  const res = await get('/factories');
  expect(res.status).toBe(200);
  const factories = factorySummarySchema.array().parse(res.body);
  expect(factories.map((f) => [f.name, f.lotCount])).toEqual([
    ['Marigold Garments', 13],
    ['Kite Apparel', 7],
  ]);
});

test('the board has the steps, the people, the lots and the totals', async () => {
  const board = boardSchema.parse((await get('/factories/2/board')).body);
  expect(board.factory.name).toBe('Kite Apparel');
  expect(board.stages.map((s) => [s.name, s.supervisor.name])).toEqual([
    ['cutting', 'Gurdeep'],
    ['stitching', 'Simran'],
    ['washing', 'Manoj'],
    ['quality check', 'Asha'],
    ['packing', 'Balwinder'],
    ['dispatch', 'Ritu'],
  ]);
  expect(board.people.filter((p) => p.role === 'owner')).toHaveLength(1);
  expect(board.lots).toHaveLength(7);
  expect(board.totals).toEqual({
    lots: 7,
    inProduction: 6,
    dispatched: 1,
    piecesShort: 18,
  });
});

test('a normal move works, and fewer pieces mark the lot short', async () => {
  const first = await move(5, { fromStage: 'stitching', piecesOut: 300 });
  expect(first.status).toBe(201);
  expect(first.body).toMatchObject({
    currentStage: 'washing',
    currentPieces: 300,
  });

  const second = await move(5, { fromStage: 'washing', piecesOut: 290 });
  const lot = lotDetailSchema.parse(second.body);
  expect(lot).toMatchObject({
    currentStage: 'quality_check',
    currentPieces: 290,
    startPieces: 300,
  });
  expect(lot.history.at(-1)).toMatchObject({
    fromStage: 'washing',
    toStage: 'quality_check',
    piecesIn: 300,
    piecesOut: 290,
    movedBy: 'Suresh',
  });
});

test.each([
  ['text', { fromStage: 'washing', piecesOut: 'many' }],
  ['half a piece', { fromStage: 'washing', piecesOut: 1.5 }],
  ['below 0', { fromStage: 'washing', piecesOut: -1 }],
  ['a stage that is not text', { fromStage: 7, piecesOut: 1 }],
  ['nothing', {}],
])('refuses %s with 400', async (_name, body) => {
  const res = await move(6, body);
  expect([res.status, res.body.error.code]).toEqual([400, 'INVALID_INPUT']);
});

test('refuses broken JSON with 400', async () => {
  const res = await request(app)
    .post('/api/factories/1/lots/6/moves')
    .type('json')
    .send('{ "fromStage": ');
  expect([res.status, res.body.error.code]).toEqual([400, 'INVALID_INPUT']);
});

test('a Kite lot asked for through Marigold gives 404', async () => {
  const kiteLot: Lot = (await get('/factories/2/board')).body.lots[0];
  const before = await countMoves(kiteLot.id);

  const read = await get(`/factories/1/lots/${kiteLot.id}`);
  expect([read.status, read.body.error.code]).toEqual([404, 'LOT_NOT_FOUND']);

  const moved = await move(kiteLot.id, {
    fromStage: kiteLot.currentStage,
    piecesOut: 0,
  });
  expect([moved.status, moved.body.error.code]).toEqual([404, 'LOT_NOT_FOUND']);
  expect(await countMoves(kiteLot.id)).toBe(before);
});

test('an unknown factory gives 404', async () => {
  const res = await get('/factories/99/board');
  expect([res.status, res.body.error.code]).toEqual([404, 'FACTORY_NOT_FOUND']);
});

test('an old page cannot move a lot again', async () => {
  const res = await move(6, { fromStage: 'stitching', piecesOut: 480 });
  expect([res.status, res.body.error.code]).toEqual([409, 'LOT_ALREADY_MOVED']);
});

test('a dispatched lot cannot move', async () => {
  const res = await move(13, { fromStage: 'dispatch', piecesOut: 220 });
  expect([res.status, res.body.error.code]).toEqual([409, 'LOT_DISPATCHED']);
});

test('more pieces out than in gives 422', async () => {
  const res = await move(6, { fromStage: 'washing', piecesOut: 481 });
  expect([res.status, res.body.error.code]).toEqual([422, 'PIECES_TOO_HIGH']);
  expect(res.body.error.message).toContain('480');
});

test('two moves at the same time: one works, the other gets 409', async () => {
  const before = await countMoves(7);
  const both = await Promise.all([
    move(7, { fromStage: 'washing', piecesOut: 450 }),
    move(7, { fromStage: 'washing', piecesOut: 440 }),
  ]);
  expect(both.map((res) => res.status).sort()).toEqual([201, 409]);
  expect(await countMoves(7)).toBe(before + 1);
});

test('if saving the lot fails, the move is not saved either', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  await db.pool.query(
    "alter table lots add constraint broken check (id <> 1 or current_stage = 'cutting')",
  );
  const res = await move(1, { fromStage: 'cutting', piecesOut: 280 });
  await db.pool.query('alter table lots drop constraint broken');

  expect(res.status).toBe(500);
  expect(JSON.stringify(res.body)).not.toContain('constraint');
  expect(await countMoves(1)).toBe(0);
});

// Steps and people. These use Kite, so the lots of the tests above stay the same.
const kite = async () =>
  boardSchema.parse((await get('/factories/2/board')).body);
const kitePath = '/api/factories/2';
const manoj = 15;

test('a new step goes into the list, and lots go through it', async () => {
  const added = await request(app).post(`${kitePath}/stages`).send({
    name: 'Printing',
    icon: 'printing',
    supervisorId: manoj,
    before: 'washing',
  });
  expect(added.status).toBe(201);
  const { stages, lots } = boardSchema.parse(added.body);
  expect(stages.map((s) => s.name)).toEqual([
    'cutting',
    'stitching',
    'Printing',
    'washing',
    'quality check',
    'packing',
    'dispatch',
  ]);

  const lot = lots.find((l) => l.currentStage === 'stitching')!;
  const printing = stages[2]!.key;
  const first = await move(
    lot.id,
    { fromStage: 'stitching', piecesOut: lot.currentPieces },
    2,
  );
  expect(first.body.currentStage).toBe(printing);

  // A step with a lot in it can not go away.
  const remove = () => request(app).delete(`${kitePath}/stages/${printing}`);
  expect((await remove()).body.error.code).toBe('STAGE_HAS_LOTS');

  await move(
    lot.id,
    { fromStage: printing, piecesOut: lot.currentPieces - 2 },
    2,
  );
  expect((await remove()).status).toBe(200);
  expect((await kite()).stages).toHaveLength(6);

  // The step is gone, but the history still knows it.
  const { history } = lotDetailSchema.parse(
    (await get(`/factories/2/lots/${lot.id}`)).body,
  );
  expect(history.at(-1)).toMatchObject({
    stageName: 'Printing',
    movedBy: 'Manoj',
    toStage: 'washing',
  });
});

test('refuses steps that make no sense', async () => {
  const add = (change: object) =>
    request(app)
      .post(`${kitePath}/stages`)
      .send({
        name: 'Pressing',
        icon: 'pressing',
        supervisorId: manoj,
        before: 'packing',
        ...change,
      });
  const code = async (answer: PromiseLike<{ body: Problem }>) =>
    (await answer).body.error.code;
  type Problem = { error: { code: string } };

  expect(await code(add({ name: ' Packing ' }))).toBe('NAME_TAKEN');
  expect(await code(add({ name: ' ' }))).toBe('INVALID_INPUT');
  expect(await code(add({ icon: 'rocket' }))).toBe('INVALID_INPUT');
  expect(await code(add({ before: 'nowhere' }))).toBe('STAGE_NOT_FOUND');
  // Person 1 works at Marigold.
  expect(await code(add({ supervisorId: 1 }))).toBe('PERSON_NOT_FOUND');
  expect(await code(request(app).delete(`${kitePath}/stages/dispatch`))).toBe(
    'STAGE_MUST_STAY',
  );
});

test('a step can get a new name and another supervisor', async () => {
  const res = await request(app)
    .put(`${kitePath}/stages/packing`)
    .send({ name: 'boxing', icon: 'packing', supervisorId: manoj });
  const packing = boardSchema.parse(res.body).stages[4]!;
  expect(packing).toMatchObject({ key: 'packing', name: 'boxing' });
  expect(packing.supervisor.name).toBe('Manoj');
});

test('people can be added, changed and removed', async () => {
  const people = `${kitePath}/people`;
  const send = { name: 'Tara', role: 'worker', face: 'fringe' };
  const added = await request(app).post(people).send(send);
  const tara = boardSchema.parse(added.body).people.at(-1)!;
  expect(tara).toMatchObject(send);

  const changed = await request(app)
    .put(`${people}/${tara.id}`)
    .send({ ...send, role: 'manager' });
  expect(boardSchema.parse(changed.body).people.at(-1)!.role).toBe('manager');

  // Through the other factory this person does not exist.
  const other = await request(app).delete(`/api/factories/1/people/${tara.id}`);
  expect(other.body.error.code).toBe('PERSON_NOT_FOUND');

  const removed = await request(app).delete(`${people}/${tara.id}`);
  const left = boardSchema.parse(removed.body).people;
  expect(left.some((p) => p.id === tara.id)).toBe(false);

  const busy = await request(app).delete(`${people}/${manoj}`);
  expect(busy.body.error.code).toBe('PERSON_IS_BUSY');
  const owner = left.find((p) => p.role === 'owner')!;
  const gone = await request(app).delete(`${people}/${owner.id}`);
  expect(gone.body.error.code).toBe('OWNER_MUST_STAY');
  const second = await request(app)
    .post(people)
    .send({ ...send, role: 'owner' });
  expect(second.body.error.code).toBe('OWNER_MUST_STAY');
});

test('a new lot starts in the first step with all its pieces', async () => {
  const lot = {
    lotNumber: '300',
    garment: 'White polo',
    buyer: 'New Buyer',
    fabric: 'pin',
    pieces: 120,
  };
  const add = (body: object) =>
    request(app).post(`${kitePath}/lots`).send(body);
  const board = boardSchema.parse((await add(lot)).body);
  expect(board.lots.find((l) => l.lotNumber === '300')).toMatchObject({
    currentStage: board.stages[0]!.key,
    startPieces: 120,
    currentPieces: 120,
    buyer: 'New Buyer',
  });

  const again = await add(lot);
  expect([again.status, again.body.error.code]).toEqual([
    409,
    'LOT_NUMBER_TAKEN',
  ]);
  expect((await add({ ...lot, lotNumber: '301', pieces: 0 })).status).toBe(400);
  // Another factory may use the same number.
  const other = await request(app).post('/api/factories/1/lots').send(lot);
  expect(other.status).toBe(201);
});

test('the factory can get a new name', async () => {
  const rename = (name: string) =>
    request(app).put(kitePath).send({ name, city: 'Ludhiana' });
  expect((await rename('Kite Knits')).body.factory.name).toBe('Kite Knits');
  expect((await rename('')).status).toBe(400);
});

// The last test, because it puts all the sample data back.
test('a reset puts the sample data back, but only once a minute', async () => {
  const reset = () => request(app).post('/api/demo/reset');
  expect((await reset()).status).toBe(200);
  expect((await get('/factories/1/lots/5')).body.currentStage).toBe(
    'stitching',
  );
  const again = await reset();
  expect([again.status, again.body.error.code]).toEqual([
    429,
    'RESET_TOO_SOON',
  ]);
});
