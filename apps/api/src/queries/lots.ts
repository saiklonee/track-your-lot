import type { Lot, Move, Stage } from '@track-your-lot/shared';
import type { ClientBase, Pool } from 'pg';

// Every query here asks for the factory too, so one factory never sees the
// lots of another.

const lotColumns = `
  id, lot_number as "lotNumber", garment, buyer, fabric,
  start_pieces as "startPieces", current_stage as "currentStage",
  current_pieces as "currentPieces"`;

export async function listLots(db: Pool, factoryId: number) {
  const { rows } = await db.query<Lot>(
    `select ${lotColumns} from lots
     where factory_id = $1 order by lot_number desc`,
    [factoryId],
  );
  return rows;
}

export async function findLot(
  db: Pool | ClientBase,
  factoryId: number,
  lotId: number,
) {
  const { rows } = await db.query<Lot>(
    `select ${lotColumns} from lots where factory_id = $1 and id = $2`,
    [factoryId, lotId],
  );
  return rows[0];
}

/** Reads a lot and holds it, so that a second move has to wait for this one. */
export async function lockLot(
  client: ClientBase,
  factoryId: number,
  lotId: number,
) {
  const { rows } = await client.query<Lot>(
    `select ${lotColumns} from lots
     where factory_id = $1 and id = $2
     for update`,
    [factoryId, lotId],
  );
  return rows[0];
}

export async function listMoves(
  db: Pool | ClientBase,
  factoryId: number,
  lotId: number,
) {
  const { rows } = await db.query<
    Omit<Move, 'createdAt'> & { createdAt: Date }
  >(
    `select moves.id, from_stage as "fromStage", to_stage as "toStage",
            pieces_in as "piecesIn", pieces_out as "piecesOut",
            moved_by as "movedBy", moves.created_at as "createdAt"
     from moves
     join lots on lots.id = moves.lot_id
     where lots.factory_id = $1 and lots.id = $2
     order by from_stage`,
    [factoryId, lotId],
  );
  return rows;
}

export async function insertMove(
  client: ClientBase,
  move: {
    lotId: number;
    fromStage: Stage;
    toStage: Stage;
    piecesIn: number;
    piecesOut: number;
    movedBy: string;
  },
) {
  await client.query(
    `insert into moves (lot_id, from_stage, to_stage, pieces_in, pieces_out, moved_by)
     values ($1, $2, $3, $4, $5, $6)`,
    [
      move.lotId,
      move.fromStage,
      move.toStage,
      move.piecesIn,
      move.piecesOut,
      move.movedBy,
    ],
  );
}

export async function updateLot(
  client: ClientBase,
  factoryId: number,
  lotId: number,
  stage: Stage,
  pieces: number,
) {
  await client.query(
    `update lots
     set current_stage = $3, current_pieces = $4, updated_at = now()
     where factory_id = $1 and id = $2`,
    [factoryId, lotId, stage, pieces],
  );
}
