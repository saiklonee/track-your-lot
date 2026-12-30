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
export const lotNumberTaken = (lotNumber: string) =>
  new ApiError(409, 'LOT_NUMBER_TAKEN', `There is already a Lot ${lotNumber}.`);
export const tooManyLots = (most: number) =>
  new ApiError(409, 'TOO_MANY_LOTS', `The demo keeps ${most} lots here.`);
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
export const stageNotFound = () =>
  new ApiError(404, 'STAGE_NOT_FOUND', 'This step is not in this factory.');
export const stageHasLots = () =>
  new ApiError(
    409,
    'STAGE_HAS_LOTS',
    'There are lots in this step. Move them on first.',
  );
export const stageMustStay = () =>
  new ApiError(
    409,
    'STAGE_MUST_STAY',
    'A factory needs dispatch, and at least one step before it.',
  );
export const tooManyStages = (most: number) =>
  new ApiError(409, 'TOO_MANY_STAGES', `A factory can have ${most} steps.`);
export const nameTaken = (name: string) =>
  new ApiError(409, 'NAME_TAKEN', `There is already a step called ${name}.`);
export const personNotFound = () =>
  new ApiError(404, 'PERSON_NOT_FOUND', 'This person is not in this factory.');
export const personIsBusy = () =>
  new ApiError(
    409,
    'PERSON_IS_BUSY',
    'This person looks after a step. Give the step to someone else first.',
  );
export const ownerMustStay = () =>
  new ApiError(
    409,
    'OWNER_MUST_STAY',
    'A factory has exactly one owner, and that can not change here.',
  );
export const tooManyPeople = (most: number) =>
  new ApiError(409, 'TOO_MANY_PEOPLE', `The demo keeps ${most} people here.`);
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
