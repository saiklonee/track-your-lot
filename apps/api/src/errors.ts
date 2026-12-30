/** A problem that we expect, with a message that a supervisor understands. */
export class ApiError extends Error {
  status: number;
  code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export const invalidInput = (message: string) =>
  new ApiError(400, 'INVALID_INPUT', message);
export const factoryNotFound = () =>
  new ApiError(404, 'FACTORY_NOT_FOUND', 'This factory does not exist.');
export const lotNotFound = () =>
  new ApiError(404, 'LOT_NOT_FOUND', 'This lot is not in this factory.');
export const lotAlreadyMoved = () =>
  new ApiError(
    409,
    'LOT_ALREADY_MOVED',
    'Someone already moved this lot. Here is where it is now.',
  );
export const lotDispatched = () =>
  new ApiError(
    409,
    'LOT_DISPATCHED',
    'This lot is dispatched. It cannot move any further.',
  );
export const piecesTooHigh = (piecesIn: number) =>
  new ApiError(
    422,
    'PIECES_TOO_HIGH',
    `Only ${piecesIn} pieces came in, so no more than ${piecesIn} can leave.`,
  );
export const tooManyRequests = () =>
  new ApiError(
    429,
    'TOO_MANY_REQUESTS',
    'Too many changes at once. Wait a minute and try again.',
  );
export const resetTooSoon = () =>
  new ApiError(
    429,
    'RESET_TOO_SOON',
    'The demo was reset less than a minute ago. Try again soon.',
  );
