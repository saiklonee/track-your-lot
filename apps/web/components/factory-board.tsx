'use client';

import { useQuery } from '@tanstack/react-query';
import { countTotals } from '@track-your-lot/shared';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { getBoard, getFactories } from '../lib/api';
import { countPieces } from '../lib/describe-move';
import { seconds } from '../lib/motion';
import { filterLots, tabs, type Tab } from '../lib/filter-lots';
import { FloorColumns } from './floor-columns';
import { GlideGroup, glideSeconds } from './glide-group';
import { Icon } from './icon';
import { Loading3D } from './loading-3d';
import { LotPanel } from './lot-panel';
import { Loading, Problem } from './messages';
import { Sidebar } from './sidebar';
import { BoardSkeleton } from './skeletons';
import { hasSeenTour, rememberTour, Tour } from './tour';

// Three.js is large, so the browser gets it only when someone opens the 3D view.
const Factory3D = dynamic(() => import('./factory-3d/factory-3d'), {
  ssr: false,
  loading: () => <Loading3D />,
});
const views = [
  { name: 'Board', icon: 'columns' },
  { name: '3D', icon: 'box' },
] as const;

const isPhone = () => window.matchMedia('(max-width: 639px)').matches;
const neverChanges = () => () => {};

/**
 * True a moment after "open" becomes true. A browser does one job at a time, and
 * starting 3D is a big job. Started at once, it stops the button halfway.
 */
function useAfterGlide(open: boolean) {
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(
      () => setDone(true),
      seconds(glideSeconds) * 1000 + 50,
    );
    return () => {
      clearTimeout(timer);
      setDone(false);
    };
  }, [open]);
  return done;
}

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
  // The open lot. After a drop, its number of pieces is ready to type over.
  const [chosen, setChosen] = useState<{ id: number; dropped: boolean }>();
  const [view, setView] = useState<(typeof views)[number]['name']>('Board');
  const canStart3D = useAfterGlide(view === '3D');
  const router = useRouter();

  // The tour starts by itself on the first visit, and with the Tour button.
  const seenTour = useSyncExternalStore(neverChanges, hasSeenTour, () => true);
  const [tourOpen, setTourOpen] = useState<boolean>();
  const showTour = tourOpen ?? !seenTour;

  const lots = board.data?.lots ?? [];
  const chosenLot = lots.find((lot) => lot.id === chosen?.id);
  const showing = filterLots(lots, { buyer, tab, search });
  // Counted from the cards that are showing, so the two always match.
  const totals = countTotals(showing);

  const choose = (lotId: number) => {
    // A phone has no room for a panel, so it opens the supervisor's screen.
    if (isPhone()) {
      router.push(`/factories/${factoryId}/lots/${lotId}/move`);
    } else {
      setChosen({ id: lotId, dropped: false });
    }
  };

  const closePanel = () => {
    setChosen(undefined);
    document.getElementById(`lot-${chosen?.id}`)?.focus();
  };

  const startTour = () => {
    setBuyer('');
    setTab('All lots');
    setSearch('');
    setChosen(undefined);
    setView('Board');
    setTourOpen(true);
  };

  const showLotInTour = (show: boolean) => {
    const example = lots.find((lot) => lot.currentPieces < lot.startPieces);
    const lot = example ?? lots[0];
    setChosen(
      show && lot && !isPhone() ? { id: lot.id, dropped: false } : undefined,
    );
  };

  const endTour = () => {
    rememberTour();
    setChosen(undefined);
    setTourOpen(false);
    document.getElementById('tour-button')?.focus();
  };

  return (
    <div className="flex min-h-dvh flex-col p-2 lg:flex-row">
      <Sidebar
        loading={board.isPending || factories.isPending}
        factories={factories.data ?? []}
        factory={factories.data?.find((f) => String(f.id) === factoryId)}
        lots={lots}
        buyer={buyer}
        onBuyer={setBuyer}
        search={search}
        onSearch={setSearch}
        onTour={startTour}
      />

      <main className="outlined relative flex min-w-0 flex-1 flex-col overflow-hidden rounded-[18px] bg-panel px-4 pt-[26px] pb-4 lg:px-6 lg:pb-6">
        <header className="mb-[22px] flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
          <div>
            <h1 className="big text-[28px] leading-[1.15]">Factory floor</h1>
            {board.isPending && (
              <span
                aria-hidden="true"
                className="skeleton mt-2.5 block h-3.5 w-64 rounded"
              />
            )}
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
          <div className="flex flex-wrap gap-3">
            <GlideGroup
              label="View"
              className="outlined flex gap-0.5 rounded-[14px] bg-col p-1"
              pillClassName="rounded-[10px]"
            >
              {views.map(({ name, icon }) => (
                <button
                  key={name}
                  type="button"
                  aria-pressed={view === name}
                  onClick={() => setView(name)}
                  className={`touch relative flex h-9 items-center justify-center gap-2 rounded-[10px] px-3.5 font-medium transition-colors max-sm:px-3 ${view === name ? 'text-accent' : 'quiet text-muted'}`}
                >
                  <Icon name={icon} />
                  {name}
                </button>
              ))}
            </GlideGroup>
            <div data-tour="tabs">
              <GlideGroup
                label="Which lots"
                className="outlined flex gap-0.5 rounded-[14px] bg-col p-1"
                pillClassName="rounded-[10px]"
              >
                {tabs.map((name) => (
                  <button
                    key={name}
                    type="button"
                    aria-pressed={tab === name}
                    onClick={() => setTab(name)}
                    className={`touch relative h-9 rounded-[10px] px-4 font-medium transition-colors max-sm:px-3 ${tab === name ? 'text-accent' : 'quiet text-muted'}`}
                  >
                    {name}
                  </button>
                ))}
              </GlideGroup>
            </div>
          </div>
        </header>

        {board.isPending && (
          <Loading what="the factory floor">
            <BoardSkeleton />
          </Loading>
        )}
        {board.isError && !board.data && (
          <Problem error={board.error} onRetry={() => board.refetch()} />
        )}
        {board.data && view === '3D' && !canStart3D && <Loading3D />}
        {board.data && view === '3D' && canStart3D && (
          <Factory3D
            factoryName={board.data.factory.name}
            lots={showing}
            supervisors={board.data.supervisors}
            chosenId={chosen?.id}
            onChoose={choose}
            onShowBoard={() => setView('Board')}
          />
        )}
        {board.data && view === 'Board' && (
          <FloorColumns
            lots={showing}
            supervisors={board.data.supervisors}
            chosenId={chosen?.id}
            onChoose={choose}
            onDrop={(lotId) => setChosen({ id: lotId, dropped: true })}
          />
        )}

        {board.data && chosenLot && (
          <LotPanel
            key={`${chosenLot.id}-${chosen?.dropped}`}
            factoryId={factoryId}
            lot={chosenLot}
            supervisor={board.data.supervisors[0]?.name}
            dropped={chosen?.dropped ?? false}
            onClose={closePanel}
          />
        )}
      </main>

      {board.data && showTour && (
        <Tour onShowLot={showLotInTour} onClose={endTour} />
      )}
    </div>
  );
}
