'use client';

import type { Board } from '@track-your-lot/shared';
import type { ReactNode } from 'react';
import { useBoard } from '../lib/use-board';
import { Loading, Problem } from './messages';

const mainClass =
  'outlined flex min-w-0 flex-1 flex-col rounded-[18px] bg-panel px-4 pt-[26px] pb-8 lg:overflow-y-auto lg:px-6';

/** The panel of every page except the factory floor. */
export function PageFrame({
  factoryId,
  what,
  skeleton,
  children,
}: {
  factoryId: string;
  /** What is loading, for someone who can not see the skeleton. */
  what: string;
  skeleton: ReactNode;
  children: (board: Board) => ReactNode;
}) {
  const board = useBoard(factoryId);
  if (board.isPending) return <PageLoading what={what}>{skeleton}</PageLoading>;
  return (
    <main className={mainClass}>
      {board.data ? (
        children(board.data)
      ) : (
        <Problem error={board.error} onRetry={() => board.refetch()} />
      )}
    </main>
  );
}

/** The same panel, before the page is there. */
export function PageLoading({
  what,
  children,
}: {
  what: string;
  children: ReactNode;
}) {
  return (
    <main className={mainClass}>
      <Loading what={what}>{children}</Loading>
    </main>
  );
}
