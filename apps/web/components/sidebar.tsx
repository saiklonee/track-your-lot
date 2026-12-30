'use client';

import type { FactorySummary, Lot } from '@track-your-lot/shared';
import { buyerLooks } from '../lib/looks';
import { FactorySwitcher } from './factory-switcher';
import { ResetButton } from './reset-button';
import { ThemeSwitch } from './theme-switch';
import { Logo } from './tiles';

function Folder({ color }: { color: string }) {
  return (
    <svg
      width="20"
      height="17"
      viewBox="0 0 20 17"
      fill={color}
      aria-hidden="true"
      className="shrink-0"
    >
      <path
        opacity=".6"
        d="M1 3.4A2.4 2.4 0 0 1 3.4 1H7l2.2 2.2h7.4A2.4 2.4 0 0 1 19 5.6v8a2.4 2.4 0 0 1-2.4 2.4H3.4A2.4 2.4 0 0 1 1 13.6Z"
      />
      <path d="M1 7h18v6.6a2.4 2.4 0 0 1-2.4 2.4H3.4A2.4 2.4 0 0 1 1 13.6Z" />
    </svg>
  );
}

export function Sidebar({
  factories,
  factory,
  lots,
  buyer,
  onBuyer,
  search,
  onSearch,
}: {
  factories: FactorySummary[];
  factory: FactorySummary | undefined;
  lots: Lot[];
  buyer: string;
  onBuyer: (buyer: string) => void;
  search: string;
  onSearch: (search: string) => void;
}) {
  // The empty name stands for all buyers.
  const buyers = ['', ...new Set(lots.map((lot) => lot.buyer).sort())];

  return (
    <nav
      aria-label="Lots"
      className="flex shrink-0 flex-col gap-[18px] px-2.5 pt-3.5 pb-3 lg:w-[250px] lg:pr-4"
    >
      <Logo />
      {factory && <FactorySwitcher factories={factories} current={factory} />}

      <label className="raised touch flex h-10 items-center gap-2.5 rounded-[11px] px-3">
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          stroke="var(--muted)"
          strokeWidth="1.6"
          strokeLinecap="round"
          aria-hidden="true"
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
          className="h-full min-w-0 flex-1 bg-transparent outline-offset-[6px] placeholder:text-muted max-lg:text-base"
        />
      </label>

      <div>
        <h2 className="px-2.5 pb-2 text-[13px] text-muted">Buyers</h2>
        {/* On a phone the buyers are one row that scrolls sideways. */}
        <div className="flex gap-[3px] max-lg:-mx-1 max-lg:overflow-x-auto max-lg:p-1 lg:flex-col">
          {buyers.map((name) => {
            const chosen = buyer === name;
            const count = lots.filter((l) => !name || l.buyer === name).length;
            return (
              <button
                key={name}
                type="button"
                aria-pressed={chosen}
                onClick={() => onBuyer(name)}
                className={`touch flex h-10 shrink-0 items-center gap-[11px] rounded-[11px] px-[11px] ${chosen ? 'raised font-semibold' : 'quiet text-muted'}`}
              >
                <Folder color={buyerLooks[name]?.folder ?? '#7f8b88'} />
                <span className="flex-1 whitespace-nowrap">
                  {name || 'All buyers'}
                </span>
                <span className="font-normal text-muted">{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-auto flex gap-3 max-lg:items-center max-lg:justify-between lg:flex-col">
        <ResetButton />
        <ThemeSwitch />
        {factory && (
          <div className="flex items-center gap-[11px] rounded-[14px] bg-col p-2.5 max-lg:hidden">
            <span
              aria-hidden="true"
              className="grid size-9 place-items-center rounded-full bg-linear-to-b from-[#f0b468] to-[#c9743a] font-bold text-[#2c1503]"
            >
              {factory.ownerName[0]}
            </span>
            <span>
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
