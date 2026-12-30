'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { resetDemo } from '../lib/api';
import { Icon } from './icon';

export function ResetButton() {
  const queryClient = useQueryClient();
  const reset = useMutation({
    mutationFn: resetDemo,
    onSuccess: () => queryClient.invalidateQueries(),
  });

  return (
    <div>
      <button
        type="button"
        disabled={reset.isPending}
        onClick={() => {
          if (window.confirm('Put all sample lots back, for everyone?')) {
            reset.mutate();
          }
        }}
        data-tip="Reset demo data"
        className="quiet touch tip tip-small relative flex h-10 w-full items-center whitespace-nowrap gap-[11px] rounded-[11px] px-[11px] text-muted small:justify-center small:px-0"
      >
        <Icon name="reset" />
        <span className="small:sr-only">
          {reset.isPending ? 'Putting the lots back' : 'Reset demo data'}
        </span>
      </button>
      <p
        role="status"
        className="px-[11px] text-[13px] text-muted small:sr-only"
      >
        {reset.error?.message ??
          (reset.isSuccess && 'The sample lots are back.')}
      </p>
    </div>
  );
}
