'use client';

import { useEffect, useSyncExternalStore } from 'react';

interface Message {
  text: string;
}

let message: Message | undefined;
const listeners = new Set<() => void>();

function show(next: Message | undefined) {
  message = next;
  listeners.forEach((listener) => listener());
}

/** Says for a few seconds that something worked. A new message takes the place of the old one. */
export const toast = (text: string) => show({ text });

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** The place where the messages appear. It stands on the page once. */
export function Toast() {
  const current = useSyncExternalStore(
    subscribe,
    () => message,
    () => undefined,
  );
  useEffect(() => {
    if (!current) return;
    const timer = setTimeout(() => show(undefined), 4000);
    return () => clearTimeout(timer);
  }, [current]);

  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-3 bottom-6 z-50 flex justify-center"
    >
      {current && (
        <p className="toast floating flex items-center gap-2.5 rounded-2xl px-4 py-3 font-semibold">
          <svg
            width="18"
            height="18"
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
          {current.text}
        </p>
      )}
    </div>
  );
}
