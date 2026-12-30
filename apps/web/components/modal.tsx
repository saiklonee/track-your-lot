'use client';

import type { useChangeBoard } from '../lib/use-board';
import { Busy } from './busy';
import { useId, useLayoutEffect, useRef, type ReactNode } from 'react';

/** A form over the page. The browser keeps the focus inside, and gives it back. */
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
      className="floating m-auto max-h-[calc(100dvh-24px)] w-[460px] max-w-[calc(100vw-24px)] overflow-y-auto rounded-[20px] p-6 text-ink backdrop:bg-black/60"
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

/** The buttons under a form, with what went wrong above them. */
export function FormButtons({
  change,
  onCancel,
}: {
  change: ReturnType<typeof useChangeBoard>;
  onCancel: () => void;
}) {
  const saving = change.isPending;
  return (
    <>
      <p role="alert" className="mt-4 min-h-5 text-[13px] font-semibold">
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
    </>
  );
}
