import { stageName, type Lot } from '@track-your-lot/shared';

export const countPieces = (count: number) =>
  `${count.toLocaleString('en-IN')} ${count === 1 ? 'piece' : 'pieces'}`;

/**
 * Says what will happen if this many pieces leave the stage, and whether that
 * is allowed. The lot panel and the phone screen both use it. The server checks
 * the number again, because a browser can be changed by anyone.
 */
export function describeMove(
  { currentPieces, currentStage }: Pick<Lot, 'currentPieces' | 'currentStage'>,
  typed: string,
) {
  const piecesOut = Number(typed);
  // Only digits: this refuses an empty field, "-5", "4.5" and "1e2".
  if (!/^\d+$/.test(typed.trim()) || piecesOut > currentPieces) {
    return {
      allowed: false,
      warn: false,
      piecesOut: 0,
      message: `Enter a whole number from 0 to ${currentPieces}.`,
    };
  }

  const missing = currentPieces - piecesOut;
  const stage = stageName(currentStage);
  if (missing === 0) {
    return {
      allowed: true,
      warn: false,
      piecesOut,
      message: `${currentPieces} came in. Enter how many are leaving.`,
    };
  }
  return {
    allowed: true,
    warn: true,
    piecesOut,
    message:
      piecesOut === 0
        ? `Nothing leaves. This marks all ${countPieces(missing)} short in ${stage}.`
        : `This marks ${countPieces(missing)} short in ${stage}.`,
  };
}
