import {
  boardSchema,
  errorSchema,
  factorySummarySchema,
  lotDetailSchema,
  type MoveRequest,
} from '@track-your-lot/shared';

/** A problem that the API explained, such as LOT_ALREADY_MOVED. */
export class ApiProblem extends Error {
  code: string;

  constructor(code: string, message: string) {
    super(message);
    this.code = code;
  }
}

async function request(path: string, init?: RequestInit): Promise<unknown> {
  // If the API is down there is no JSON, or no answer at all.
  const response = await fetch(`/api${path}`, init).catch(() => undefined);
  const body: unknown = await response?.json().catch(() => undefined);
  if (response?.ok && body !== undefined) return body;

  const known = errorSchema.safeParse(body);
  if (known.success) {
    throw new ApiProblem(known.data.error.code, known.data.error.message);
  }
  throw new Error('The factory data is not answering right now.');
}

export const getFactories = async () =>
  factorySummarySchema.array().parse(await request('/factories'));

export const getBoard = async (factoryId: string) =>
  boardSchema.parse(await request(`/factories/${factoryId}/board`));

export const getLot = async (factoryId: string, lotId: string) =>
  lotDetailSchema.parse(await request(`/factories/${factoryId}/lots/${lotId}`));

export const moveLot = async (
  factoryId: string,
  lotId: string,
  move: MoveRequest,
) =>
  lotDetailSchema.parse(
    await request(`/factories/${factoryId}/lots/${lotId}/moves`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(move),
    }),
  );

export const resetDemo = () => request('/demo/reset', { method: 'POST' });
