'use client';

import { useQuery } from '@tanstack/react-query';
import {
  nextStage,
  piecesShort,
  type Lot,
  type Stage,
} from '@track-your-lot/shared';
import { useEffect, useRef, useState } from 'react';
import { ApiProblem, getLot } from '../lib/api';
import { describeMove } from '../lib/describe-move';
import { useMoveLot } from '../lib/use-move-lot';
import { Busy } from './busy';
import { Face } from './face';
import {
  GarmentAndBuyer,
  History,
  MissingPieces,
  StageTrack,
} from './lot-details';
import { Loading, Problem } from './messages';
import { HistorySkeleton } from './skeletons';
import { GarmentTile } from './tiles';

export function LotPanel({
  factoryId,
  lot,
  stages,
  dropped,
  onClose,
}: {
  factoryId: string;
  lot: Lot;
  stages: Stage[];
  /** The lot was dropped on the next stage, so ask for the pieces at once. */
  dropped: boolean;
  onClose: () => void;
}) {
  const lotId = String(lot.id);
  const detail = useQuery({
    queryKey: ['lot', factoryId, lotId],
    queryFn: () => getLot(factoryId, lotId),
  });
  const history = detail.data?.history ?? [];
  const now = stages.find((stage) => stage.key === lot.currentStage);

  const panel = useRef<HTMLElement>(null);
  useEffect(() => {
    const pieces = panel.current?.querySelector('input');
    if (dropped && pieces) pieces.select();
    else panel.current?.focus();
  }, [dropped]);
  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !event.defaultPrevented) onClose();
    };
    // A click on an empty place closes the panel. Buttons, other lots and turning the 3D view do not.
    const closeOutside = ({ target }: MouseEvent) => {
      const kept = 'aside, button, a, input, label, dialog, canvas';
      if (target instanceof Element && !target.closest(kept)) onClose();
    };
    window.addEventListener('keydown', closeOnEscape);
    window.addEventListener('click', closeOutside);
    return () => {
      window.removeEventListener('keydown', closeOnEscape);
      window.removeEventListener('click', closeOutside);
    };
  }, [onClose]);

  return (
    <aside
      ref={panel}
      tabIndex={-1}
      data-tour="panel"
      aria-label={`Lot ${lot.lotNumber}`}
      className="drawer floating inset-y-3 right-3 z-10 w-[372px] max-w-[calc(100%-24px)] overflow-y-auto rounded-2xl p-[22px] outline-none max-lg:fixed lg:absolute"
    >
      <div className="flex items-center gap-3.5">
        <GarmentTile
          garment={lot.garment}
          fabric={lot.fabric}
          className="size-[72px] rounded-[14px]"
        />
        <div className="min-w-0 flex-1">
          <h2 className="big text-[22px] leading-[1.2]">Lot {lot.lotNumber}</h2>
          <GarmentAndBuyer lot={lot} />
        </div>
        <button
          type="button"
          aria-label="Close"
          onClick={onClose}
          className="quiet touch grid size-9 place-items-center self-start rounded-[10px] text-muted"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" />
          </svg>
        </button>
      </div>

      <p className="mt-[26px] mb-4 flex items-baseline gap-2 text-base text-muted">
        <span className="big text-[48px] leading-none text-ink">
          {lot.currentPieces.toLocaleString('en-IN')}
        </span>{' '}
        of {lot.startPieces.toLocaleString('en-IN')} pieces
      </p>
      <StageTrack lot={lot} stages={stages} history={history} />
      {now && (
        <p className="mt-3 flex items-center gap-2 text-[13px] text-muted">
          <Face face={now.supervisor.face} size={26} />
          Now in {now.name}, with {now.supervisor.name}
        </p>
      )}
      {detail.isPending && piecesShort(lot) > 0 && (
        // Keeps the place of the warning, so the form does not jump.
        <span
          aria-hidden="true"
          className="skeleton mt-4 block h-[42px] rounded-[11px]"
        />
      )}
      <MissingPieces history={history} />

      <MoveForm factoryId={factoryId} lot={lot} stages={stages} />

      {detail.isPending && (
        <Loading what="the history">
          <HistorySkeleton />
        </Loading>
      )}
      {detail.isError && !detail.data && (
        <Problem error={detail.error} onRetry={() => detail.refetch()} />
      )}
      {detail.data && <History lot={lot} stages={stages} history={history} />}
    </aside>
  );
}

function MoveForm({
  factoryId,
  lot,
  stages,
}: {
  factoryId: string;
  lot: Lot;
  stages: Stage[];
}) {
  const nameOf = (key: string) =>
    stages.find((stage) => stage.key === key)?.name ?? '';
  const now = nameOf(lot.currentStage);
  const move = useMoveLot(factoryId, String(lot.id));
  // Nothing typed yet means that all the pieces leave.
  const [typed, setTyped] = useState<string>();
  const value = typed ?? String(lot.currentPieces);
  const plan = describeMove(lot, now, value);
  const next = nextStage(stages, lot.currentStage);

  let hint = plan.message;
  let hintColor = plan.warn ? 'text-short' : 'text-muted';
  if (!plan.allowed) hintColor = 'font-semibold text-ink';
  if (move.isError) {
    hint = move.error.message;
    hintColor = 'font-semibold text-ink';
  } else if (move.isSuccess) {
    hint = `Moved to ${nameOf(move.data.currentStage)}.`;
    hintColor = 'text-accent';
  }

  return (
    <form
      className="mt-[22px]"
      onSubmit={(event) => {
        event.preventDefault();
        if (!plan.allowed || move.isPending) return;
        move.mutate(
          { fromStage: lot.currentStage, piecesOut: plan.piecesOut },
          {
            onSuccess: () => setTyped(undefined),
            // The lot is somewhere else now, so the typed number is too old.
            onError: (error) =>
              error instanceof ApiProblem && setTyped(undefined),
          },
        );
      }}
    >
      {next && (
        <>
          <label htmlFor="pieces-out" className="mb-2 block font-[550]">
            Pieces leaving {now}
          </label>
          <div className="flex gap-2">
            <input
              id="pieces-out"
              type="number"
              inputMode="numeric"
              min={0}
              max={lot.currentPieces}
              aria-describedby="move-hint"
              aria-invalid={!plan.allowed}
              value={value}
              onChange={(event) => {
                setTyped(event.target.value);
                move.reset();
              }}
              className="field h-11 w-24 rounded-xl px-3 text-base font-semibold"
            />
            <button
              type="submit"
              disabled={!plan.allowed || move.isPending}
              // The second click of a double click must not move the lot again.
              onClick={(event) => event.detail > 1 && event.preventDefault()}
              className="go h-11 flex-1 rounded-xl font-semibold"
            >
              {move.isPending ? <Busy>Moving</Busy> : `Move to ${next.name}`}
            </button>
          </div>
        </>
      )}
      <p
        id="move-hint"
        role="status"
        className={`mt-[9px] min-h-[19px] text-[13px] ${hintColor}`}
      >
        {next || move.isSuccess || move.isError
          ? hint
          : 'This lot is dispatched.'}
      </p>
    </form>
  );
}
