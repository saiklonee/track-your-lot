import { expect, test } from 'vitest';
import { listShortLots } from '../src/queries/short-lots.ts';
import { withSampleData } from './test-database.ts';

test('lists the short lots of Marigold', async () => {
  await withSampleData(async (client) => {
    expect(await listShortLots(client, 1)).toEqual([
      {
        lot_id: 10,
        lot_number: '096',
        stage: 'quality_check',
        pieces_short: 8,
      },
      { lot_id: 9, lot_number: '097', stage: 'stitching', pieces_short: 4 },
      { lot_id: 6, lot_number: '101', stage: 'stitching', pieces_short: 20 },
    ]);
  });
});

test('lists the short lots of Kite, and none of Marigold', async () => {
  await withSampleData(async (client) => {
    expect(await listShortLots(client, 2)).toEqual([
      { lot_id: 19, lot_number: '208', stage: 'washing', pieces_short: 3 },
      { lot_id: 17, lot_number: '211', stage: 'stitching', pieces_short: 15 },
    ]);
  });
});

test('a lot that lost pieces in two stages has two rows', async () => {
  await withSampleData(async (client) => {
    await client.query(
      `insert into moves (lot_id, from_stage, to_stage, pieces_in, pieces_out, moved_by)
       values (6, 'washing', 'quality_check', 480, 472, 'Suresh')`,
    );
    const rows = await listShortLots(client, 1);
    expect(rows.filter((row) => row.lot_id === 6)).toEqual([
      { lot_id: 6, lot_number: '101', stage: 'stitching', pieces_short: 20 },
      { lot_id: 6, lot_number: '101', stage: 'washing', pieces_short: 8 },
    ]);
  });
});
