import { expect, test } from 'vitest';
import { refuseOnLive, reset } from '../db/seed.ts';
import { withSampleData } from './test-database.ts';

test('a reset gives the whole sample, with the same ids every time', async () => {
  await withSampleData(async (client) => {
    await client.query("update lots set garment = 'changed'");
    await reset(client);
    const { rows } = await client.query(
      `select (select count(*)::int from factories) as factories,
              (select count(*)::int from people) as people,
              (select count(*)::int from stages) as stages,
              (select count(*)::int from lots) as lots,
              (select count(*)::int from moves) as moves,
              (select garment from lots where id = 6 and lot_number = '101') as lot_6`,
    );
    expect(rows).toEqual([
      {
        factories: 2,
        people: 19,
        stages: 12,
        lots: 20,
        moves: 46,
        lot_6: 'Denim shirt',
      },
    ]);
  });
});

test('each factory has the right totals', async () => {
  await withSampleData(async (client) => {
    const { rows } = await client.query(
      `select factories.name,
              count(*)::int as lots,
              (count(*) filter (where current_stage = 'dispatch'))::int as dispatched,
              sum(start_pieces - current_pieces)::int as short
       from factories join lots on lots.factory_id = factories.id
       group by factories.id order by factories.id`,
    );
    expect(rows).toEqual([
      { name: 'Marigold Garments', lots: 13, dispatched: 2, short: 32 },
      { name: 'Kite Apparel', lots: 7, dispatched: 1, short: 18 },
    ]);
  });
});

test("every lot's stage and pieces match its moves", async () => {
  await withSampleData(async (client) => {
    // Lists every lot where the two tables disagree, or where a move does not
    // start with the pieces that the move before it let out.
    const { rows } = await client.query(
      `with steps as (
         select moves.*,
                lag(pieces_out) over in_order as previous_out,
                lag(to_stage) over in_order as previous_stage,
                lead(id) over in_order is null as is_last
         from moves
         window in_order as (partition by lot_id order by id)
       )
       select lots.lot_number
       from lots left join steps on steps.lot_id = lots.id
       where (steps.id is null
              and (current_stage, current_pieces) <> ('cutting', start_pieces))
          or (is_last
              and (current_stage, current_pieces) <> (to_stage, pieces_out))
          or pieces_in <> coalesce(previous_out, start_pieces)
          or from_stage <> coalesce(previous_stage, 'cutting')`,
    );
    expect(rows).toEqual([]);
  });
});

test.each([
  [
    'more pieces out than in',
    'washing',
    'quality_check',
    481,
    'moves_pieces_never_go_up',
  ],
  [
    'fewer than 0 pieces',
    'washing',
    'quality_check',
    -1,
    'moves_pieces_never_go_up',
  ],
  ['skipping a stage', 'washing', 'packing', 480, 'moves_one_stage_forward'],
  ['going back', 'washing', 'stitching', 480, 'moves_one_stage_forward'],
  [
    'leaving a stage twice',
    'stitching',
    'washing',
    480,
    'moves_lot_id_from_stage_key',
  ],
])(
  'the database refuses %s',
  async (_name, from, to, piecesOut, constraint) => {
    await withSampleData(async (client) => {
      const move = client.query(
        `insert into moves (lot_id, from_stage, to_stage, pieces_in, pieces_out, moved_by)
       values (6, $1, $2, 480, $3, 'Suresh')`,
        [from, to, piecesOut],
      );
      await expect(move).rejects.toMatchObject({ constraint });
    });
  },
);

test('a database marked as live cannot be reset', async () => {
  await withSampleData(async (client) => {
    await client.query("set local app.environment = 'live'");
    await expect(refuseOnLive(client)).rejects.toThrow('live database');
  });
});
