'use client';

import { useEffect, useState, type ReactNode } from 'react';

/** Shows grey shapes at once, and says what is happening when it takes long. */
export function Loading({
  what,
  children,
}: {
  what: string;
  children: ReactNode;
}) {
  const [slow, setSlow] = useState(false);

  // The free database sleeps when nobody uses it. Say so instead of just waiting.
  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), 3000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <>
      <p role="status" className={slow ? 'pb-4 text-muted' : 'sr-only'}>
        {slow
          ? 'The demo was asleep and is waking up. This takes a few seconds.'
          : `Loading ${what}`}
      </p>
      {children}
    </>
  );
}

export function Problem({
  error,
  onRetry,
}: {
  error: Error;
  onRetry: () => void;
}) {
  return (
    <div role="alert" className="m-auto p-6 text-center">
      <p className="mb-4 text-base">{error.message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="raised touch h-10 rounded-[11px] px-4 font-semibold"
      >
        Try again
      </button>
    </div>
  );
}
