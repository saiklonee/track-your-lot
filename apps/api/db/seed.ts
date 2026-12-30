import { stages } from '@track-your-lot/shared';
import type { ClientBase } from 'pg';
import factories from './seed.json' with { type: 'json' };

/** A time during the working day, some days ago. 04:00 UTC is 9:30 in India. */
function workday(daysAgo: number, minutes: number) {
  const time = new Date();
  time.setUTCDate(time.getUTCDate() - daysAgo);
  time.setUTCHours(4, minutes, 0, 0);
  return time;
}

/** Turns seed.json into rows for the four tables. The ids are always the same. */
function sampleRows() {
  const rows = {
    factories: [] as object[],
    supervisors: [] as object[],
    lots: [] as object[],
    moves: [] as object[],
  };

  factories.forEach((factory, index) => {
    const factoryId = index + 1;
    rows.factories.push({
      id: factoryId,
      name: factory.name,
      city: factory.city,
      owner_name: factory.owner,
    });
    for (const stage of stages) {
      const name = factory.supervisors[stage];
      rows.supervisors.push({ factory_id: factoryId, stage, name });
    }

    for (const lot of factory.lots) {
      const lotId = rows.lots.length + 1;
      const finished: number[] = lot.piecesOutPerStage;
      const minutes = lotId * 15;
      let pieces = lot.startPieces;

      finished.forEach((piecesOut, i) => {
        rows.moves.push({
          lot_id: lotId,
          from_stage: stages[i],
          to_stage: stages[i + 1],
          pieces_in: pieces,
          pieces_out: piecesOut,
          moved_by: factory.supervisors[stages[i]!],
          created_at: workday(finished.length - i, minutes),
        });
        pieces = piecesOut;
      });

      rows.lots.push({
        id: lotId,
        factory_id: factoryId,
        lot_number: lot.lotNumber,
        garment: lot.garment,
        buyer: lot.buyer,
        fabric: lot.fabric,
        start_pieces: lot.startPieces,
        current_stage: stages[finished.length],
        current_pieces: pieces,
        created_at: workday(finished.length + 1, minutes),
        updated_at: workday(1, minutes),
      });
    }
  });

  return rows;
}

/** Adds the sample data to empty tables. Call it inside a transaction. */
export async function seed(client: ClientBase) {
  const rows = sampleRows();

  // jsonb_populate_recordset turns a list of objects into table rows, so each
  // table needs one trip to the database instead of one for every row.
  await client.query(
    'insert into factories select * from jsonb_populate_recordset(null::factories, $1)',
    [JSON.stringify(rows.factories)],
  );
  await client.query(
    'insert into supervisors select * from jsonb_populate_recordset(null::supervisors, $1)',
    [JSON.stringify(rows.supervisors)],
  );
  await client.query(
    'insert into lots select * from jsonb_populate_recordset(null::lots, $1)',
    [JSON.stringify(rows.lots)],
  );
  await client.query(
    `insert into moves (lot_id, from_stage, to_stage, pieces_in, pieces_out, moved_by, created_at)
     select lot_id, from_stage, to_stage, pieces_in, pieces_out, moved_by, created_at
     from jsonb_populate_recordset(null::moves, $1)`,
    [JSON.stringify(rows.moves)],
  );
  // The ids above were chosen here, so tell Postgres where to continue counting.
  await client.query(
    `select setval(pg_get_serial_sequence('factories', 'id'), (select max(id) from factories)),
            setval(pg_get_serial_sequence('lots', 'id'), (select max(id) from lots))`,
  );
}

/** Deletes everything and puts the sample data back. Call it inside a transaction. */
export async function reset(client: ClientBase) {
  await client.query(
    'truncate factories, supervisors, lots, moves restart identity',
  );
  await seed(client);
}

/** The live database carries this mark, so it is safe even if .env points to it by mistake. */
export async function refuseOnLive(client: ClientBase) {
  const { rows } = await client.query<{ environment: string | null }>(
    "select current_setting('app.environment', true) as environment",
  );
  if (rows[0]?.environment === 'live') {
    throw new Error('This is the live database. Nothing was changed.');
  }
}
