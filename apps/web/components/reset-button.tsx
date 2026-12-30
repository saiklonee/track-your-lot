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
        className="quiet touch flex h-10 w-full items-center whitespace-nowrap gap-[11px] rounded-[11px] px-[11px] text-muted"
      >
        <Icon name="reset" />
        {reset.isPending ? 'Putting the lots back' : 'Reset demo data'}
      </button>
      <p role="status" className="px-[11px] text-[13px] text-muted">
        {reset.error?.message ??
          (reset.isSuccess && 'The sample lots are back.')}
      </p>
    </div>
  );
}
