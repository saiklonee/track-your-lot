'use client';

import { useQuery } from '@tanstack/react-query';
import { nextStage, type LotDetail } from '@track-your-lot/shared';
import Link from 'next/link';
import { useState } from 'react';
import { ApiProblem, getLot } from '../lib/api';
import { describeMove } from '../lib/describe-move';
import { useMoveLot } from '../lib/use-move-lot';
import { Busy } from './busy';
import { Face } from './face';
import { GarmentAndBuyer, History, StageTrack } from './lot-details';
import { Loading, Problem } from './messages';
import { PhoneSkeleton } from './skeletons';
import { GarmentTile } from './tiles';

const steps = [-10, -1, 1, 10];

export function PhoneMove({
  factoryId,
  lotId,
}: {
  factoryId: string;
  lotId: string;
}) {
  const lot = useQuery({
    queryKey: ['lot', factoryId, lotId],
    queryFn: () => getLot(factoryId, lotId),
  });

  return (
    <main className="mx-auto flex min-h-dvh max-w-[430px] flex-col px-5 pt-7 pb-6 text-base">
      {lot.isPending && (
        <Loading what="the lot">
          <PhoneSkeleton />
        </Loading>
      )}
      {lot.isError && !lot.data && (
        <Problem error={lot.error} onRetry={() => lot.refetch()} />
      )}
      {lot.data && <MoveScreen factoryId={factoryId} lot={lot.data} />}
    </main>
  );
}

function MoveScreen({ factoryId, lot }: { factoryId: string; lot: LotDetail }) {
  const move = useMoveLot(factoryId, String(lot.id));
  const [typed, setTyped] = useState<string>();
  const value = typed ?? String(lot.currentPieces);
  const { stages } = lot;
  const now = stages.find((stage) => stage.key === lot.currentStage)!;
  const plan = describeMove(lot, now.name, value);
  const next = nextStage(stages, lot.currentStage);
  const entering = next && !move.isSuccess;

  const change = (count: string) => {
    setTyped(count);
    move.reset();
  };

  let note = plan.warn || !plan.allowed ? plan.message : 'All pieces are here.';
  if (!next) note = 'This lot is dispatched.';
  if (move.isSuccess) note = 'Saved in the lot history.';
  if (move.isError) note = move.error.message;
  const isWarning = entering && plan.warn && !move.isError;

  let question = 'How many pieces are leaving?';
  if (!next) question = 'Pieces dispatched';
  if (move.isSuccess) question = 'Pieces moved';

  return (
    <>
      <form
        className="flex min-h-[calc(100dvh-52px)] flex-col"
        onSubmit={(event) => {
          event.preventDefault();
          if (!plan.allowed || move.isPending) return;
          move.mutate(
            { fromStage: lot.currentStage, piecesOut: plan.piecesOut },
            {
              onError: (error) =>
                error instanceof ApiProblem && setTyped(undefined),
            },
          );
        }}
      >
        <div className="flex items-center gap-3.5">
          <GarmentTile
            garment={lot.garment}
            fabric={lot.fabric}
            className="size-[72px] rounded-[16px]"
          />
          <div className="min-w-0 flex-1">
            <h1 className="big text-[26px] leading-[1.2]">
              Lot {lot.lotNumber}
            </h1>
            <GarmentAndBuyer lot={lot} />
          </div>
          <Link
            href={`/factories/${factoryId}`}
            aria-label="Back to the factory floor"
            className="quiet grid size-11 shrink-0 place-items-center self-start rounded-xl text-muted"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" />
            </svg>
          </Link>
        </div>

        <div className="mt-[26px]">
          <StageTrack lot={lot} stages={stages} history={lot.history} />
        </div>
        <p className="mt-3 flex items-center gap-2.5 text-muted">
          <Face face={now.supervisor.face} size={34} />
          <span>
            Now in {now.name}
            {entering && `, next is ${next.name}`}
          </span>
        </p>

        <section className="outlined mt-[26px] rounded-[22px] bg-panel px-[18px] pt-[26px] pb-[18px] text-center">
          <h2 id="question" className="font-[550]">
            {question}
          </h2>
          {entering ? (
            <input
              type="text"
              inputMode="numeric"
              autoComplete="off"
              aria-labelledby="question"
              aria-describedby="note"
              aria-invalid={!plan.allowed}
              value={value}
              onChange={(event) => change(event.target.value)}
              className="big mt-3 mb-0.5 w-full rounded-xl bg-transparent text-center text-[92px] leading-none tracking-[-0.04em]"
            />
          ) : (
            <p className="big mt-3 mb-0.5 text-[92px] leading-none tracking-[-0.04em]">
              {lot.currentPieces}
            </p>
          )}
          <p className="text-muted">
            {entering
              ? `${lot.currentPieces} came in`
              : `of ${lot.startPieces} pieces`}
          </p>
          {entering && (
            <div
              role="group"
              aria-labelledby="question"
              className="mt-6 grid grid-cols-4 gap-[9px]"
            >
              {steps.map((step) => (
                <button
                  key={step}
                  type="button"
                  onClick={() => {
                    const count = (Number(value) || 0) + step;
                    const highest = lot.currentPieces;
                    change(String(Math.min(highest, Math.max(0, count))));
                  }}
                  className="raised h-16 touch-manipulation rounded-2xl text-center text-xl font-semibold"
                >
                  {step > 0 ? `+${step}` : `−${-step}`}
                </button>
              ))}
            </div>
          )}
        </section>

        <p
          id="note"
          role="status"
          className={`mt-3.5 mb-6 rounded-[15px] px-4 py-3.5 font-semibold ${isWarning ? 'bg-short-bg text-short' : 'bg-col text-accent'}`}
        >
          {note}
        </p>

        {entering ? (
          <button
            type="submit"
            disabled={!plan.allowed || move.isPending}
            className="go mt-auto h-[60px] shrink-0 rounded-[17px] text-lg font-semibold"
          >
            {move.isPending ? <Busy>Moving</Busy> : `Move to ${next.name}`}
          </button>
        ) : (
          <Link
            href={`/factories/${factoryId}`}
            className="go mt-auto grid h-[60px] shrink-0 place-items-center rounded-[17px] text-lg font-semibold"
          >
            Back to the factory floor
          </Link>
        )}
      </form>

      <History lot={lot} stages={stages} history={lot.history} />
    </>
  );
}
