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

test('the board has the supervisors, the lots and the totals', async () => {
  const board = boardSchema.parse((await get('/factories/2/board')).body);
  expect(board.factory.name).toBe('Kite Apparel');
  expect(board.supervisors).toHaveLength(6);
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
  ['an unknown stage', { fromStage: 'ironing', piecesOut: 1 }],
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
