import type { Stage } from '@track-your-lot/shared';
import type { ClientBase, Pool } from 'pg';

/** One loss: a lot, and a stage in which some of its pieces went missing. */
export interface ShortLot {
  lot_id: number;
  lot_number: string;
  stage: Stage;
  pieces_short: number;
}

/**
 * Lists the lots of one factory that are short, with the stage where the pieces
 * went missing. A lot that lost pieces in two stages gives two rows.
 * Sorted by lot number, then by stage.
 */
export async function listShortLots(
  db: Pool | ClientBase,
  factoryId: number,
): Promise<ShortLot[]> {
  // Each move is one lot leaving one stage. Fewer pieces out than in means that
  // the missing ones were lost in the stage it left.
  const sql = `
    select lots.id as lot_id,
           lots.lot_number,
           moves.from_stage as stage,
           moves.pieces_in - moves.pieces_out as pieces_short
    from moves
    join lots on lots.id = moves.lot_id
    where lots.factory_id = $1
      and moves.pieces_out < moves.pieces_in
    order by lots.lot_number, moves.from_stage`;

  const { rows } = await db.query<ShortLot>(sql, [factoryId]);
  return rows;
}
