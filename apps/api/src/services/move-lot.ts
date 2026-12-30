import { nextStage, type MoveRequest } from '@track-your-lot/shared';
import type { Pool } from 'pg';
import {
  factoryNotFound,
  lotAlreadyMoved,
  lotDispatched,
  lotNotFound,
  piecesTooHigh,
} from '../errors.ts';
import { findSupervisor } from '../queries/factories.ts';
import { insertMove, lockLot, updateLot } from '../queries/lots.ts';
import { inTransaction } from '../transaction.ts';

/** Moves a lot to the next stage. The move and the lot are saved together, or not at all. */
export async function moveLot(
  pool: Pool,
  factoryId: number,
  lotId: number,
  { fromStage, piecesOut }: MoveRequest,
) {
  await inTransaction(pool, async (client) => {
    // From here until the end, a second move of this lot has to wait.
    const lot = await lockLot(client, factoryId, lotId);
    if (!lot) throw lotNotFound();

    // The person was looking at an old page, or pressed the button twice.
    if (lot.currentStage !== fromStage) throw lotAlreadyMoved();

    const toStage = nextStage(fromStage);
    if (!toStage) throw lotDispatched();

    const piecesIn = lot.currentPieces;
    if (piecesOut > piecesIn) throw piecesTooHigh(piecesIn);

    const movedBy = await findSupervisor(client, factoryId, fromStage);
    if (!movedBy) throw factoryNotFound();

    await insertMove(client, {
      lotId,
      fromStage,
      toStage,
      piecesIn,
      piecesOut,
      movedBy,
    });
    await updateLot(client, factoryId, lotId, toStage, piecesOut);
  });
}
