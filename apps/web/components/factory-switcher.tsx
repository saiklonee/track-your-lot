'use client';

import type { FactorySummary } from '@track-your-lot/shared';
import Link from 'next/link';
import { useRef, useState } from 'react';
import { factoryTile } from '../lib/looks';

function FactoryTile({ factory }: { factory: FactorySummary }) {
  return (
    <span
      aria-hidden="true"
      className="cloth grid size-[34px] shrink-0 place-items-center rounded-[9px] font-bold text-white"
      style={{ background: factoryTile(factory.id) }}
    >
      {factory.name[0]}
    </span>
  );
}

export function FactorySwitcher({
  factories,
  current,
}: {
  factories: FactorySummary[];
  current: FactorySummary;
}) {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);

  return (
    <div
      className="relative"
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || !open) return;
        // Tells the lot panel that this Escape was not for it.
        event.preventDefault();
        setOpen(false);
        button.current?.focus();
      }}
      onBlur={(event) => {
        // Close when the focus leaves the switcher altogether.
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-label={`Switch factory, now ${current.name}`}
        onClick={() => setOpen(!open)}
        data-tip={current.name}
        className="raised tip tip-small relative flex w-full items-center gap-[11px] rounded-[13px] px-[11px] py-[9px] small:justify-center small:p-1.5"
      >
        <FactoryTile factory={current} />
        <span className="min-w-0 flex-1 whitespace-nowrap small:sr-only">
          <span className="block font-semibold">{current.name}</span>
          <span className="block text-[13px] text-muted">{current.city}</span>
        </span>
        <svg
          width="14"
          height="16"
          viewBox="0 0 14 16"
          fill="none"
          stroke="var(--muted)"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="small:hidden"
        >
          <path d="M4 6l3-3 3 3M4 10l3 3 3-3" />
        </svg>
      </button>

      {open && (
        <div
          role="group"
          aria-label="Factories"
          // Keeps the focus here when someone presses between two links.
          tabIndex={-1}
          className="floating absolute inset-x-0 top-[calc(100%+8px)] z-10 rounded-[15px] p-1.5 small:right-auto small:w-60"
        >
          {factories.map((factory) => (
            <Link
              key={factory.id}
              href={`/factories/${factory.id}`}
              aria-current={factory.id === current.id ? 'page' : undefined}
              onClick={() => setOpen(false)}
              className="quiet flex items-center gap-[11px] rounded-[10px] p-2"
            >
              <FactoryTile factory={factory} />
              <span className="min-w-0 flex-1">
                <span className="block font-[550]">{factory.name}</span>
                <span className="block text-[13px] text-muted">
                  {factory.lotCount} lots
                </span>
              </span>
              {factory.id === current.id && (
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M3.5 8.5l3 3 6-7" />
                </svg>
              )}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
