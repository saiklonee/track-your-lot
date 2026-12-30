import { piecesShort, type Lot } from '@track-your-lot/shared';
import { BuyerLogo, GarmentTile } from './tiles';

export function LotCard({
  lot,
  chosen = false,
  onChoose,
}: {
  lot: Lot;
  chosen?: boolean;
  onChoose: () => void;
}) {
  const short = piecesShort(lot);
  return (
    <button
      type="button"
      data-short={short > 0 || undefined}
      id={`lot-${lot.id}`}
      aria-pressed={chosen}
      onClick={onChoose}
      className={`raised lift block w-full rounded-[13px] p-2.5 ${chosen ? 'outline-2 outline-offset-0 outline-accent' : ''}`}
    >
      <span className="flex items-center gap-2.5">
        <GarmentTile
          garment={lot.garment}
          fabric={lot.fabric}
          className="size-[52px] rounded-[10px]"
        />
        <span className="min-w-0">
          <span className="block font-semibold">Lot {lot.lotNumber}</span>
          <span className="block text-[13px] leading-[1.25] text-muted">
            {lot.garment}
          </span>
        </span>
      </span>
      <span className="mt-2.5 flex items-center gap-2 text-[13px]">
        <BuyerLogo buyer={lot.buyer} className="size-5 rounded-md" />
        <span className="truncate">{lot.buyer}</span>
      </span>
      <span className="mt-2.5 flex h-6 items-center justify-between gap-1.5">
        <span className="font-[550]">
          {lot.currentPieces.toLocaleString('en-IN')} pcs
        </span>
        {short > 0 && (
          <span className="rounded-[7px] bg-short-bg px-2 py-0.5 text-[13px] font-semibold whitespace-nowrap text-short">
            {short.toLocaleString('en-IN')} short
          </span>
        )}
      </span>
    </button>
  );
}
