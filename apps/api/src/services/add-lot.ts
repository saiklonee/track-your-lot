import type { NewLotRequest } from '@track-your-lot/shared';
import type { Pool } from 'pg';
import { lotNumberTaken, tooManyLots } from '../errors.ts';
import { lockFactory } from '../queries/factories.ts';
import { insertLot, listLots } from '../queries/lots.ts';
import { listStages } from '../queries/stages.ts';
import { inTransaction } from '../transaction.ts';

/** Anyone can use the demo, so keep the board at a size that a page can show. */
const mostLots = 60;

/** A new lot always starts in the first stage, with all of its pieces. */
export async function addLot(
  pool: Pool,
  factoryId: number,
  request: NewLotRequest,
) {
  await inTransaction(pool, async (client) => {
    await lockFactory(client, factoryId, 'update');
    const lots = await listLots(client, factoryId);
    if (lots.length >= mostLots) throw tooManyLots(mostLots);
    const [first] = await listStages(client, factoryId);
    if (!(await insertLot(client, factoryId, first!.key, request))) {
      throw lotNumberTaken(request.lotNumber);
    }
  });
}
