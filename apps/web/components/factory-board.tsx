'use client';

import { useQuery } from '@tanstack/react-query';
import { countTotals, stageName, stages } from '@track-your-lot/shared';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { getBoard, getFactories } from '../lib/api';
import { countPieces } from '../lib/describe-move';
import { filterLots, tabs, type Tab } from '../lib/filter-lots';
import { LotCard } from './lot-card';
import { LotPanel } from './lot-panel';
import { Loading, Problem } from './messages';
import { Sidebar } from './sidebar';
import { StageRing } from './tiles';

export function FactoryBoard({ factoryId }: { factoryId: string }) {
  const factories = useQuery({
    queryKey: ['factories'],
    queryFn: getFactories,
  });
  const board = useQuery({
    queryKey: ['board', factoryId],
    queryFn: () => getBoard(factoryId),
  });

  const [buyer, setBuyer] = useState('');
  const [tab, setTab] = useState<Tab>('All lots');
  const [search, setSearch] = useState('');

  const [chosenId, setChosenId] = useState<number>();
  const router = useRouter();

  const lots = board.data?.lots ?? [];
  const chosen = lots.find((lot) => lot.id === chosenId);
  const showing = filterLots(lots, { buyer, tab, search });
  // Counted from the cards that are showing, so the two always match.
  const totals = countTotals(showing);

  const choose = (lotId: number) => {
    // A phone has no room for a panel, so it opens the supervisor's screen.
    if (window.matchMedia('(max-width: 639px)').matches) {
      router.push(`/factories/${factoryId}/lots/${lotId}/move`);
    } else {
      setChosenId(lotId);
    }
  };

  const closePanel = () => {
    setChosenId(undefined);
    document.getElementById(`lot-${chosenId}`)?.focus();
  };

  return (
    <div className="flex min-h-dvh flex-col p-2 lg:flex-row">
      <Sidebar
        factories={factories.data ?? []}
        factory={factories.data?.find((f) => String(f.id) === factoryId)}
        lots={lots}
        buyer={buyer}
        onBuyer={setBuyer}
        search={search}
        onSearch={setSearch}
      />

      <main className="outlined relative flex min-w-0 flex-1 flex-col overflow-hidden rounded-[18px] bg-panel px-4 pt-[26px] pb-4 lg:px-6 lg:pb-6">
        <header className="mb-[22px] flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
          <div>
            <h1 className="big text-[28px] leading-[1.15]">Factory floor</h1>
            {board.data && (
              <p className="mt-1.5 text-[15px] text-muted">
                {totals.lots} {totals.lots === 1 ? 'lot' : 'lots'}:{' '}
                {totals.inProduction} in production, {totals.dispatched}{' '}
                dispatched
                {totals.piecesShort > 0 && (
                  <span className="font-semibold text-short max-sm:block sm:ml-3.5">
                    {countPieces(totals.piecesShort)} short
                  </span>
                )}
              </p>
            )}
          </div>
          <div
            role="group"
            aria-label="Which lots"
            className="outlined flex gap-0.5 rounded-[14px] bg-col p-1"
          >
            {tabs.map((name) => (
              <button
                key={name}
                type="button"
                aria-pressed={tab === name}
                onClick={() => setTab(name)}
                className={`touch h-9 rounded-[10px] px-4 font-medium max-sm:px-3 ${tab === name ? 'raised text-accent' : 'quiet text-muted'}`}
              >
                {name}
              </button>
            ))}
          </div>
        </header>

        {board.isPending && <Loading what="the factory floor" />}
        {board.isError && !board.data && (
          <Problem error={board.error} onRetry={() => board.refetch()} />
        )}
        {board.data && (
          <div className="-mx-1 grid min-h-0 flex-1 overflow-x-auto px-1">
            <div className="grid min-w-[1060px] grid-cols-6 gap-2.5">
              {stages.map((stage, step) => {
                const inStage = showing.filter((l) => l.currentStage === stage);
                const pieces = inStage.reduce((n, l) => n + l.currentPieces, 0);
                const supervisor = board.data.supervisors.find(
                  (person) => person.stage === stage,
                );
                return (
                  <section
                    key={stage}
                    aria-label={stageName(stage)}
                    className="outlined flex flex-col rounded-2xl bg-col px-2 pb-2"
                  >
                    <h2 className="flex h-[46px] items-center gap-2 px-1.5 font-[550]">
                      <StageRing step={step} />
                      <span className="first-letter:uppercase">
                        {stageName(stage)}
                      </span>
                      <span className="font-normal text-muted">
                        {inStage.length}
                      </span>
                    </h2>
                    <div className="flex min-h-[120px] flex-1 flex-col gap-2">
                      {inStage.map((lot) => (
                        <LotCard
                          key={lot.id}
                          lot={lot}
                          chosen={lot.id === chosenId}
                          onChoose={() => choose(lot.id)}
                        />
                      ))}
                      {inStage.length === 0 && (
                        <p className="px-2 py-[22px] text-center text-[13px] text-muted">
                          No lots here.
                        </p>
                      )}
                    </div>
                    <div className="outlined mt-2.5 flex h-[42px] items-center justify-between rounded-[11px] bg-well px-3 text-[13px] text-muted">
                      <span>{supervisor?.name}</span>
                      <span>{pieces.toLocaleString('en-IN')} pcs</span>
                    </div>
                  </section>
                );
              })}
            </div>
          </div>
        )}

        {board.data && chosen && (
          <LotPanel
            key={chosen.id}
            factoryId={factoryId}
            lot={chosen}
            supervisor={board.data.supervisors[0]?.name}
            onClose={closePanel}
          />
        )}
      </main>
    </div>
  );
}
