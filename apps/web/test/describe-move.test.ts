import { expect, test } from 'vitest';
import { describeMove } from '../lib/describe-move';

const lot = { currentPieces: 480, currentStage: 'washing' } as const;

test.each([
  ['480', '480 came in. Enter how many are leaving.'],
  ['472', 'This marks 8 pieces short in washing.'],
  ['479', 'This marks 1 piece short in washing.'],
  ['0', 'Nothing leaves. This marks all 480 pieces short in washing.'],
])('%s pieces is allowed', (typed, message) => {
  expect(describeMove(lot, typed)).toMatchObject({
    allowed: true,
    piecesOut: Number(typed),
    message,
  });
});

test.each(['', ' ', '481', '-1', '4.5', '1e2', 'many'])(
  '"%s" is not allowed',
  (typed) => {
    expect(describeMove(lot, typed)).toMatchObject({
      allowed: false,
      message: 'Enter a whole number from 0 to 480.',
    });
  },
);

test('quality check is written as people say it', () => {
  const inCheck = { currentPieces: 10, currentStage: 'quality_check' } as const;
  expect(describeMove(inCheck, '8').message).toBe(
    'This marks 2 pieces short in quality check.',
  );
});
