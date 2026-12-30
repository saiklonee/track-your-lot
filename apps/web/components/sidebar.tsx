'use client';

import type { FactorySummary, Lot } from '@track-your-lot/shared';
import { buyerLooks } from '../lib/looks';
import { sidebar } from '../lib/page-setting';
import { FactorySwitcher } from './factory-switcher';
import { GlideGroup } from './glide-group';
import { Icon } from './icon';
import { ResetButton } from './reset-button';
import { BuyersSkeleton, FactorySkeleton } from './skeletons';
import { ThemeSwitch } from './theme-switch';
import { Logo } from './tiles';

/** The logo of a buyer. The first row, for all buyers, has an icon of people. */
function BuyerMark({ buyer }: { buyer: string }) {
  const look = buyerLooks[buyer];
  return (
    <span
      aria-hidden="true"
      className="grid size-6 shrink-0 place-items-center rounded-[7px] text-white"
      style={{ background: look?.logo ?? '#5d6966' }}
    >
      <Icon name={look?.icon ?? 'people'} size={14} />
    </span>
  );
}

export function Sidebar({
  loading,
  factories,
  factory,
  lots,
  buyer,
  onBuyer,
  search,
  onSearch,
  onTour,
}: {
  loading: boolean;
  factories: FactorySummary[];
  factory: FactorySummary | undefined;
  lots: Lot[];
  buyer: string;
  onBuyer: (buyer: string) => void;
  search: string;
  onSearch: (search: string) => void;
  onTour: () => void;
}) {
  // The empty name stands for all buyers.
  const isSmall = sidebar.use() === 'small';
  const buyers = ['', ...new Set(lots.map((lot) => lot.buyer).sort())];

  return (
    <nav
      aria-label="Lots"
      className="flex shrink-0 flex-col gap-[18px] px-2.5 pt-3.5 pb-3 lg:w-[250px] lg:pr-4 lg:transition-[width] lg:duration-200 motion-reduce:transition-none small:w-[70px] small:pr-3"
    >
      <div className="flex items-center gap-1 small:flex-col small:gap-2">
        <Logo />
        <span className="flex-1 small:hidden" />
        <button
          type="button"
          id="tour-button"
          onClick={onTour}
          aria-label="Tour"
          data-tip="Take a short tour"
          className="quiet touch tip relative grid size-8 place-items-center rounded-[9px] text-muted"
        >
          <Icon name="compass" size={18} />
        </button>
        <button
          type="button"
          onClick={() => sidebar.set(isSmall ? 'full' : 'small')}
          aria-label={isSmall ? 'Open the sidebar' : 'Shrink the sidebar'}
          data-tip={isSmall ? 'Open the sidebar' : 'Shrink the sidebar'}
          className="quiet tip relative grid size-8 place-items-center rounded-[9px] text-muted max-lg:hidden"
        >
          <Icon name="sidebar" size={18} />
        </button>
      </div>
      {loading && <FactorySkeleton />}
      {!loading && factory && (
        <FactorySwitcher factories={factories} current={factory} />
      )}

      <label
        data-tip="Find a lot"
        className="raised touch tip tip-small group relative cursor-text flex h-10 items-center gap-2.5 rounded-[11px] px-3 small:justify-center small:px-0"
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          aria-hidden="true"
          // The box has no outline. The icon turns blue instead.
          className="text-muted transition-colors group-focus-within:text-accent"
        >
          <circle cx="7" cy="7" r="4.75" />
          <path d="M10.6 10.6 14 14" />
        </svg>
        <input
          type="search"
          aria-label="Find a lot"
          placeholder="Find a lot"
          value={search}
          onChange={(event) => onSearch(event.target.value)}
          // Nobody can read what they type in a small sidebar.
          onFocus={() => isSmall && sidebar.set('full')}
          className="h-full min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted max-lg:text-base small:sr-only"
        />
      </label>

      <div>
        <h2 className="px-2.5 pb-2 text-[13px] text-muted small:sr-only">
          Buyers
        </h2>
        {/* On a phone the buyers are one row that scrolls sideways. */}
        {loading ? (
          <BuyersSkeleton />
        ) : (
          <GlideGroup
            label="Buyers"
            pillClassName="rounded-[11px]"
            className="flex gap-[3px] max-lg:-mx-1 max-lg:overflow-x-auto max-lg:p-1 lg:flex-col"
          >
            {buyers.map((name) => {
              const chosen = buyer === name;
              const count = lots.filter(
                (l) => !name || l.buyer === name,
              ).length;
              return (
                <button
                  key={name}
                  type="button"
                  aria-pressed={chosen}
                  onClick={() => onBuyer(name)}
                  data-tip={name || 'All buyers'}
                  className={`touch tip tip-small relative flex h-10 shrink-0 items-center gap-[11px] rounded-[11px] px-[11px] small:justify-center small:px-0 ${chosen ? 'font-semibold' : 'quiet text-muted'}`}
                >
                  <BuyerMark buyer={name} />
                  <span className="flex-1 whitespace-nowrap small:sr-only">
                    {name || 'All buyers'}
                  </span>
                  <span className="font-normal text-muted small:sr-only">
                    {count}
                  </span>
                </button>
              );
            })}
          </GlideGroup>
        )}
      </div>

      <div className="mt-auto flex gap-3 max-lg:items-center max-lg:justify-between lg:flex-col">
        <ResetButton />
        <ThemeSwitch />
        {factory && (
          <div className="flex items-center gap-[11px] rounded-[14px] bg-col p-2.5 max-lg:hidden small:justify-center small:bg-transparent small:p-0">
            <span
              aria-hidden="true"
              className="grid size-9 place-items-center rounded-full bg-linear-to-b from-[#f0b468] to-[#c9743a] font-bold text-[#2c1503]"
            >
              {factory.ownerName[0]}
            </span>
            <span className="whitespace-nowrap small:sr-only">
              <span className="block font-semibold">{factory.ownerName}</span>
              <span className="block text-[13px] text-muted">
                Factory owner, sample
              </span>
            </span>
          </div>
        )}
      </div>
    </nav>
  );
}
