import { useSyncExternalStore } from 'react';

/**
 * A choice that lives on the <html> element, such as data-theme="light". So the
 * page looks right before React starts (see the script in app/layout.tsx).
 * It is also kept in the browser for the next visit.
 */
export function pageSetting<Value extends string>(
  name: 'theme' | 'sidebar',
  usual: Value,
) {
  const listeners = new Set<() => void>();
  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  };
  const read = () => (document.documentElement.dataset[name] ?? usual) as Value;

  return {
    use: () => useSyncExternalStore(subscribe, read, () => usual),
    set: (value: Value) => {
      document.documentElement.dataset[name] = value;
      try {
        localStorage.setItem(name, value);
      } catch {
        // Private windows can refuse this. The choice then lasts until a reload.
      }
      listeners.forEach((listener) => listener());
    },
  };
}

export const theme = pageSetting<'light' | 'dark'>('theme', 'dark');
export const sidebar = pageSetting<'full' | 'small'>('sidebar', 'full');
