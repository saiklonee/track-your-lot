import type { Lot, Move, Stage } from '@track-your-lot/shared';
import { Icon } from './icon';
import { BuyerLogo } from './tiles';

const missingIn = (move: Move) => move.piecesIn - move.piecesOut;

const day = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  timeZone: 'Asia/Kolkata',
});

/** "Denim shirt for Oak and Thread", with the logo of the buyer. */
export function GarmentAndBuyer({ lot }: { lot: Lot }) {
  return (
    <p className="text-muted">
      {lot.garment} for{' '}
      <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
        <BuyerLogo buyer={lot.buyer} className="size-5 rounded-md" />
        {lot.buyer}
      </span>
    </p>
  );
}

/** One part for every stage, orange where pieces went missing. */
export function StageTrack({
  lot,
  stages,
  history,
}: {
  lot: Lot;
  stages: Stage[];
  history: Move[];
}) {
  const current = stages.findIndex((stage) => stage.key === lot.currentStage);
  const color = (step: number) => {
    if (step > current) return 'bg-line';
    const move = history.find((m) => m.fromStage === stages[step]!.key);
    return move && missingIn(move) > 0 ? 'bg-short' : 'bg-accent';
  };
  return (
    <div aria-hidden="true" className="flex gap-1">
      {stages.map(({ key }, step) => (
        <span
          key={key}
          className={`h-1.5 flex-1 rounded-full ${color(step)}`}
        />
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
        .map((move) => `${missingIn(move)} went missing in ${move.stageName}`)
        .join(', ')}
    </p>
  );
}

export function History({
  lot,
  stages,
  history,
}: {
  lot: Lot;
  stages: Stage[];
  history: Move[];
}) {
  const now = stages.find((stage) => stage.key === lot.currentStage);
  return (
    <section>
      <h3 className="mt-[22px] mb-1 font-[550]">History</h3>
      <ol>
        {history.toReversed().map((move) => (
          <HistoryRow
            key={move.id}
            icon={move.stageIcon}
            stageName={move.stageName}
            who={`${move.movedBy}, ${day.format(new Date(move.createdAt))}`}
            flow={`${move.piecesIn} in, ${move.piecesOut} out`}
            missing={missingIn(move)}
          />
        ))}
        {history.length === 0 && now && (
          <HistoryRow
            icon={now.icon}
            stageName={now.name}
            who={`${now.supervisor.name}, in progress`}
            flow={`${lot.startPieces} planned`}
            missing={0}
          />
        )}
      </ol>
    </section>
  );
}

function HistoryRow({
  icon,
  stageName,
  who,
  flow,
  missing,
}: {
  icon: Stage['icon'];
  stageName: string;
  who: string;
  flow: string;
  missing: number;
}) {
  return (
    <li className="flex justify-between gap-3 border-b border-line py-3">
      <span>
        <span className="flex items-center gap-2 font-[550]">
          <span className="text-accent">
            <Icon name={icon} />
          </span>
          <span className="first-letter:uppercase">{stageName}</span>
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
