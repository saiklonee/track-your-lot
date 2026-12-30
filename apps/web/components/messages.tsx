'use client';

import { useEffect, useState } from 'react';

export function Loading({ what }: { what: string }) {
  const [slow, setSlow] = useState(false);

  // The free database sleeps when nobody uses it. Say so instead of just waiting.
  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), 3000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <p role="status" className="m-auto p-6 text-center text-muted">
      {slow
        ? 'The demo was asleep and is waking up. This takes a few seconds.'
        : `Loading ${what}`}
    </p>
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
