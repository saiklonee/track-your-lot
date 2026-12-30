'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { startTransition, useOptimistic, type Ref } from 'react';
import { getFactories } from '../lib/api';
import { sidebar } from '../lib/page-setting';
import { useBoard } from '../lib/use-board';
import { Face } from './face';
import { FactorySwitcher } from './factory-switcher';
import { GlideGroup } from './glide-group';
import { Icon } from './icon';
import { ResetButton } from './reset-button';
import { FactorySkeleton, OwnerSkeleton } from './skeletons';
import { ThemeSwitch } from './theme-switch';
import { Logo } from './tiles';

const pages = [
  { name: 'Floor', path: '', icon: 'columns' },
  { name: 'People', path: '/people', icon: 'people' },
  { name: 'Settings', path: '/settings', icon: 'settings' },
] as const;

export function Sidebar({
  factoryId,
  topRef,
  middleRef,
}: {
  factoryId: string;
  /** Places where a page can put something of its own. See InSidebar. */
  topRef: Ref<HTMLDivElement>;
  middleRef: Ref<HTMLDivElement>;
}) {
  const factories = useQuery({
    queryKey: ['factories'],
    queryFn: getFactories,
  });
  const factory = factories.data?.find((f) => String(f.id) === factoryId);
  const owner = useBoard(factoryId).data?.people.find(
    (person) => person.role === 'owner',
  );
  const isSmall = sidebar.use() === 'small';
  const base = `/factories/${factoryId}`;

  // The slider goes at once, and does not wait until the next page is ready.
  const path = usePathname().slice(base.length);
  const [page, setPage] = useOptimistic(
    pages.findLast((item) => path.startsWith(item.path))!.name,
  );
  const router = useRouter();

  return (
    <nav
      aria-label="Main"
      className="flex shrink-0 flex-col gap-4 px-2.5 lg:gap-3 pt-3.5 pb-3 lg:w-[250px] lg:pr-4 lg:transition-[width] lg:duration-200 motion-reduce:transition-none small:w-[70px] small:pr-3"
    >
      <div className="flex items-center gap-1 small:flex-col small:gap-1">
        <Logo />
        <span className="flex-1 small:hidden" />
        <div ref={topRef} className="contents" />
        <button
          type="button"
          onClick={() => sidebar.set(isSmall ? 'full' : 'small')}
          aria-label={isSmall ? 'Open the sidebar' : 'Shrink the sidebar'}
          data-tip={isSmall ? 'Open the sidebar' : 'Shrink the sidebar'}
          className="quiet tip relative grid size-8 place-items-center small:size-10 rounded-[9px] text-muted max-lg:hidden"
        >
          <Icon name="sidebar" size={18} />
        </button>
      </div>
      {factories.isPending && <FactorySkeleton />}
      {factory && (
        <FactorySwitcher factories={factories.data ?? []} current={factory} />
      )}

      <GlideGroup
        label="Pages"
        pillClassName="rounded-[10px]"
        className="outlined flex shrink-0 gap-0.5 rounded-[14px] bg-col p-1 small:flex-col"
      >
        {pages.map(({ name, path, icon }) => (
          <Link
            key={name}
            href={base + path}
            // Fetched before the click, so that the page is there at once.
            prefetch
            onNavigate={(event) => {
              event.preventDefault();
              startTransition(() => {
                setPage(name);
                router.push(base + path);
              });
            }}
            aria-current={page === name ? 'page' : undefined}
            data-tip={name}
            className={`touch tip relative flex h-9 flex-1 items-center justify-center gap-2 rounded-[10px] text-[13px] transition-colors small:size-10 small:flex-none ${page === name ? 'font-semibold text-accent' : 'quiet text-muted'}`}
          >
            <Icon name={icon} size={18} />
            {/* A phone shows the words, because it has no tooltips. */}
            <span className="lg:sr-only">{name}</span>
          </Link>
        ))}
      </GlideGroup>

      <div ref={middleRef} className="contents" />

      <div className="mt-auto flex shrink-0 gap-3 max-lg:items-center max-lg:justify-between lg:flex-col lg:gap-1.5">
        <ResetButton />
        <ThemeSwitch />
        {(!factory || !owner) && <OwnerSkeleton />}
        {factory && owner && (
          <Link
            href={`${base}/people/${owner.id}`}
            data-tip={`${factory.ownerName}, owner`}
            className="tip tip-small raised lift relative flex items-center gap-2.5 rounded-[14px] p-2 max-lg:hidden small:justify-center small:rounded-full small:p-1"
          >
            <Face face={factory.ownerFace} size={40} />
            <span className="min-w-0 leading-[1.3] small:sr-only">
              <span className="block truncate font-semibold">
                {factory.ownerName}
              </span>
              <span className="block text-[13px] text-muted">Owner</span>
            </span>
          </Link>
        )}
      </div>
    </nav>
  );
}
