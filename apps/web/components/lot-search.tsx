'use client';

import type { Lot } from '@track-your-lot/shared';
import { sidebar } from '../lib/page-setting';
import { GlideGroup } from './glide-group';
import { Icon } from './icon';
import { BuyersSkeleton } from './skeletons';
import { BuyerLogo } from './tiles';

/** The part of the sidebar that chooses which lots the floor shows. */
export function LotSearch({
  loading,
  lots,
  buyer,
  onBuyer,
  search,
  onSearch,
}: {
  loading: boolean;
  lots: Lot[];
  /** The empty name stands for all buyers. */
  buyer: string;
  onBuyer: (buyer: string) => void;
  search: string;
  onSearch: (search: string) => void;
}) {
  const isSmall = sidebar.use() === 'small';
  const buyers = ['', ...new Set(lots.map((lot) => lot.buyer).sort())];

  return (
    <>
      <label
        data-tip="Find a lot"
        className="raised touch tip tip-small group relative flex h-10 shrink-0 cursor-text items-center gap-2.5 rounded-[11px] px-3 small:h-12 small:justify-center small:rounded-[13px] small:px-0"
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

      {/* With many buyers this list scrolls, and the rest of the sidebar stays. */}
      <div className="lg:-mx-1 lg:min-h-0 lg:overflow-y-auto lg:px-1">
        <h2 className="px-2.5 pb-1.5 text-[13px] text-muted small:sr-only">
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
              const count = lots.filter((l) => !name || l.buyer === name);
              return (
                <button
                  key={name}
                  type="button"
                  aria-pressed={chosen}
                  onClick={() => onBuyer(name)}
                  data-tip={name || 'All buyers'}
                  className={`touch tip tip-small relative flex h-9 shrink-0 items-center gap-[11px] lg:h-[34px] rounded-[11px] px-[11px] small:mx-auto small:size-10 small:justify-center small:px-0 ${chosen ? 'font-semibold' : 'quiet text-muted'}`}
                >
                  {name ? (
                    <BuyerLogo buyer={name} className="size-6 rounded-[7px]" />
                  ) : (
                    // Not a company, so it has no logo and no colour.
                    <span className="grid size-6 place-items-center">
                      <Icon name="everything" size={18} />
                    </span>
                  )}
                  <span className="flex-1 whitespace-nowrap small:sr-only">
                    {name || 'All buyers'}
                  </span>
                  <span className="font-normal text-muted small:sr-only">
                    {count.length}
                  </span>
                </button>
              );
            })}
          </GlideGroup>
        )}
      </div>
    </>
  );
}
