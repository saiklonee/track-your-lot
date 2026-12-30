'use client';

import { useSyncExternalStore } from 'react';
import { GlideGroup } from './glide-group';

type Theme = 'light' | 'dark';

// The theme lives on the <html> element, so the page has the right colours
// before React starts. This tells React when it changes.
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};
const readTheme = (): Theme =>
  document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';

function setTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem('theme', theme);
  } catch {
    // Private windows can refuse this. The theme then lasts until a reload.
  }
  listeners.forEach((listener) => listener());
}

const choices = [
  {
    theme: 'light',
    label: 'Light',
    icon: (
      <g
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      >
        <circle cx="8" cy="8" r="2.8" />
        <path d="M8 1.3v1.4M8 13.3v1.4M1.3 8h1.4M13.3 8h1.4M3.3 3.3l1 1M11.7 11.7l1 1M3.3 12.7l1-1M11.7 4.3l1-1" />
      </g>
    ),
  },
  {
    theme: 'dark',
    label: 'Dark',
    icon: (
      <path
        d="M13.6 9.8A6 6 0 0 1 6.2 2.4 6 6 0 1 0 13.6 9.8Z"
        fill="currentColor"
      />
    ),
  },
] as const;

export function ThemeSwitch() {
  const current = useSyncExternalStore(subscribe, readTheme, () => 'dark');

  return (
    <div className="flex items-center justify-between pr-1 pl-2.5">
      <span className="text-muted max-lg:hidden">Theme</span>
      <GlideGroup
        label="Theme"
        pillClassName="rounded-[9px]"
        className="outlined flex gap-0.5 rounded-xl bg-col p-[3px]"
      >
        {choices.map(({ theme, label, icon }) => (
          <button
            key={theme}
            type="button"
            aria-label={label}
            aria-pressed={current === theme}
            onClick={() => setTheme(theme)}
            className={`touch relative grid h-8 w-[38px] place-items-center rounded-[9px] ${current === theme ? '' : 'quiet'}`}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
              {icon}
            </svg>
          </button>
        ))}
      </GlideGroup>
    </div>
  );
}
