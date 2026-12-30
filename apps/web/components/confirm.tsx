'use client';

import { useChangeBoard } from '../lib/use-board';
import { Busy } from './busy';
import { Modal } from './modal';
import { toast } from './toast';

/** Asks before something that can not be undone. */
export function Confirm({
  title,
  text,
  action,
  busy,
  mutation,
  onConfirm,
  onClose,
}: {
  title: string;
  text: string;
  action: string;
  /** What the button says while it is busy. */
  busy: string;
  mutation: { isPending: boolean; error: Error | null };
  onConfirm: () => void;
  onClose: () => void;
}) {
  return (
    <Modal title={title} onClose={onClose}>
      <p className="-mt-2 text-base text-muted">{text}</p>
      <p role="alert" className="mt-3 min-h-5 font-semibold">
        {mutation.error?.message}
      </p>
      <div className="mt-3 flex justify-end gap-2">
        <button
          type="button"
          onClick={onClose}
          className="raised h-11 rounded-xl px-4 font-semibold"
        >
          Cancel
        </button>
        <button
          type="button"
          disabled={mutation.isPending}
          onClick={onConfirm}
          className="go h-11 min-w-24 rounded-xl px-4 font-semibold"
        >
          {mutation.isPending ? <Busy>{busy}</Busy> : action}
        </button>
      </div>
    </Modal>
  );
}

/** Removes a person or a step, after a question. */
export function ConfirmRemove({
  factoryId,
  path,
  name,
  text,
  onClose,
  onRemoved = onClose,
}: {
  factoryId: string;
  path: string;
  name: string;
  text: string;
  onClose: () => void;
  onRemoved?: () => void;
}) {
  const change = useChangeBoard(factoryId);
  return (
    <Confirm
      title={`Remove ${name}?`}
      text={text}
      action="Remove"
      busy="Removing"
      mutation={change}
      onConfirm={() =>
        change.mutate(
          { method: 'DELETE', path },
          {
            onSuccess: () => {
              onRemoved();
              toast(`Removed ${name}.`);
            },
          },
        )
      }
      onClose={onClose}
    />
  );
}
