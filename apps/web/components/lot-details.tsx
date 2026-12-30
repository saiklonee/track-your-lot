import { stageName, stages, type Lot, type Move } from '@track-your-lot/shared';
import { buyerLooks } from '../lib/looks';
import { Icon } from './icon';

const missingIn = (move: Move) => move.piecesIn - move.piecesOut;

const day = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  timeZone: 'Asia/Kolkata',
});

/** "Denim shirt for Oak and Thread", with the logo of the buyer. */
export function GarmentAndBuyer({ lot }: { lot: Lot }) {
  const look = buyerLooks[lot.buyer];
  return (
    <p className="text-muted">
      {lot.garment} for{' '}
      <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
        {look && (
          <span
            aria-hidden="true"
            className="grid size-5 place-items-center rounded-md text-white"
            style={{ background: look.logo }}
          >
            <Icon name={look.icon} size={13} />
          </span>
        )}
        {lot.buyer}
      </span>
    </p>
  );
}

/** One part for every stage, orange where pieces went missing. */
export function StageTrack({ lot, history }: { lot: Lot; history: Move[] }) {
  const current = stages.indexOf(lot.currentStage);
  const color = (step: number) => {
    if (step > current) return 'bg-line';
    const move = history.find((m) => m.fromStage === stages[step]);
    return move && missingIn(move) > 0 ? 'bg-short' : 'bg-accent';
  };
  return (
    <div aria-hidden="true" className="grid grid-cols-6 gap-1">
      {stages.map((stage, step) => (
        <span key={stage} className={`h-1.5 rounded-full ${color(step)}`} />
      ))}
    </div>
  );
}

/** "20 went missing in stitching", or nothing when no piece is missing. */
export function MissingPieces({ history }: { history: Move[] }) {
  const losses = history.filter((move) => missingIn(move) > 0);
  if (losses.length === 0) return null;
  return (
    <p className="mt-4 rounded-[11px] bg-short-bg px-[13px] py-[11px] font-semibold text-short">
      {losses
        .map(
          (move) =>
            `${missingIn(move)} went missing in ${stageName(move.fromStage)}`,
        )
        .join(', ')}
    </p>
  );
}

export function History({
  lot,
  history,
  supervisor,
}: {
  lot: Lot;
  history: Move[];
  /** Who has the lot now, for a lot that has not moved yet. */
  supervisor?: string;
}) {
  return (
    <section>
      <h3 className="mt-[22px] mb-1 font-[550]">History</h3>
      <ol>
        {history.toReversed().map((move) => (
          <HistoryRow
            key={move.id}
            stage={move.fromStage}
            who={`${move.movedBy}, ${day.format(new Date(move.createdAt))}`}
            flow={`${move.piecesIn} in, ${move.piecesOut} out`}
            missing={missingIn(move)}
          />
        ))}
        {history.length === 0 && (
          <HistoryRow
            stage={lot.currentStage}
            who={supervisor ? `${supervisor}, in progress` : 'In progress'}
            flow={`${lot.startPieces} planned`}
            missing={0}
          />
        )}
      </ol>
    </section>
  );
}

function HistoryRow({
  stage,
  who,
  flow,
  missing,
}: {
  stage: Move['fromStage'];
  who: string;
  flow: string;
  missing: number;
}) {
  return (
    <li className="flex justify-between gap-3 border-b border-line py-3">
      <span>
        <span className="flex items-center gap-2 font-[550]">
          <span className="text-accent">
            <Icon name={stage} />
          </span>
          <span className="first-letter:uppercase">{stageName(stage)}</span>
        </span>
        <span className="block text-[13px] text-muted">{who}</span>
      </span>
      <span className="text-right">
        <span className="block">{flow}</span>
        {missing > 0 && (
          <span className="block text-[13px] font-semibold text-short">
            {missing} short
          </span>
        )}
      </span>
    </li>
  );
}
