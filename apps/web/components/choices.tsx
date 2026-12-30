'use client';

import type { ReactNode } from 'react';

/** Choose one of a few, all in view. Use it where a browser would have a dropdown. */
export function Choices<Value extends string | number>({
  label,
  choices,
  value,
  onChange,
}: {
  label: string;
  choices: { value: Value; name: string; picture?: ReactNode }[];
  value: Value;
  onChange: (value: Value) => void;
}) {
  return (
    <fieldset className="mt-4">
      <legend className="mb-2 font-[550]">{label}</legend>
      <div className="-m-1 flex max-h-44 flex-wrap gap-2 overflow-y-auto p-1">
        {choices.map((choice) => (
          <label
            key={choice.value}
            className="raised touch relative flex h-10 cursor-pointer items-center gap-2 rounded-xl px-3 text-muted has-checked:text-ink has-checked:outline-2 has-checked:outline-accent has-focus-visible:outline-2 has-focus-visible:outline-ink"
          >
            <input
              type="radio"
              name={label}
              checked={value === choice.value}
              onChange={() => onChange(choice.value)}
              className="sr-only"
            />
            {choice.picture}
            <span className="block first-letter:uppercase">{choice.name}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
