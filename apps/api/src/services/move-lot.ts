import { nextStage, type MoveRequest } from '@track-your-lot/shared';
import type { Pool } from 'pg';
import {
  lotAlreadyMoved,
  lotDispatched,
  lotNotFound,
  piecesTooHigh,
} from '../errors.ts';
import { lockFactory } from '../queries/factories.ts';
import { insertMove, lockLot, updateLot } from '../queries/lots.ts';
import { listStages } from '../queries/stages.ts';
import { inTransaction } from '../transaction.ts';

/** Moves a lot to the next stage. The move and the lot are saved together, or not at all. */
export async function moveLot(
  pool: Pool,
  factoryId: number,
  lotId: number,
  { fromStage, piecesOut }: MoveRequest,
) {
  await inTransaction(pool, async (client) => {
    // Nobody can change the stages of the factory while a lot is moving.
    await lockFactory(client, factoryId, 'share');
    // From here until the end, a second move of this lot has to wait.
    const lot = await lockLot(client, factoryId, lotId);
    if (!lot) throw lotNotFound();

    // The person was looking at an old page, or pressed the button twice.
    if (lot.currentStage !== fromStage) throw lotAlreadyMoved();

    const stages = await listStages(client, factoryId);
    const toStage = nextStage(stages, fromStage);
    if (!toStage) throw lotDispatched();

    const piecesIn = lot.currentPieces;
    if (piecesOut > piecesIn) throw piecesTooHigh(piecesIn);

    await insertMove(client, {
      lotId,
      fromStage,
      toStage: toStage.key,
      piecesIn,
      piecesOut,
      // The name, so the history stays right when someone else takes over.
      movedBy: stages.find((stage) => stage.key === fromStage)!.supervisor.name,
    });
    await updateLot(client, factoryId, lotId, toStage.key, piecesOut);
  });
}
