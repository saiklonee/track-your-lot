'use client';

import type { useChangeBoard } from '../lib/use-board';
import { Busy } from './busy';
import {
  useId,
  useLayoutEffect,
  useRef,
  type MouseEvent,
  type ReactNode,
} from 'react';

/** The dark part around a window belongs to the window, so compare the place of the click. */
function isOutside(event: MouseEvent<HTMLDialogElement>) {
  const { left, right, top, bottom } =
    event.currentTarget.getBoundingClientRect();
  return (
    event.target === event.currentTarget &&
    (event.clientX < left ||
      event.clientX > right ||
      event.clientY < top ||
      event.clientY > bottom)
  );
}

/**
 * A form over the page. The browser keeps the focus inside, and gives it back.
 * Escape and a click next to the window close it.
 */
export function Modal({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  // Selecting text and letting go outside must not close the window.
  const pressedOutside = useRef(false);
  const titleId = useId();
  useLayoutEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => element.close();
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onMouseDown={(event) => {
        pressedOutside.current = isOutside(event);
      }}
      onClick={(event) => {
        if (pressedOutside.current && isOutside(event)) onClose();
      }}
      className="window floating m-auto max-h-[calc(100dvh-24px)] w-[460px] max-w-[calc(100vw-24px)] overflow-y-auto rounded-[20px] p-6 text-ink backdrop:bg-black/60"
    >
      <h2 id={titleId} className="big mb-5 text-[22px] leading-tight">
        {title}
      </h2>
      {children}
    </dialog>
  );
}

export const fieldClass =
  'field mt-1.5 block h-11 w-full rounded-xl px-3 text-base';

/** The buttons under a form, with what went wrong above them. They stay in view when a form is long. */
export function FormButtons({
  change,
  onCancel,
}: {
  change: ReturnType<typeof useChangeBoard>;
  onCancel: () => void;
}) {
  const saving = change.isPending;
  return (
    <div className="sticky -bottom-6 -mx-6 mt-4 -mb-6 bg-float px-6 pt-2 pb-6">
      <p role="alert" className="min-h-5 text-[13px] font-semibold">
        {change.error?.message}
      </p>
      <div className="mt-2 flex justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="raised h-11 rounded-xl px-4 font-semibold"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={saving}
          className="go h-11 min-w-24 rounded-xl px-4 font-semibold"
        >
          {saving ? <Busy>Saving</Busy> : 'Save'}
        </button>
      </div>
    </div>
  );
}
