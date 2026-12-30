'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { resetDemo } from '../lib/api';
import { Confirm } from './confirm';
import { Icon } from './icon';
import { toast } from './toast';

export function ResetButton() {
  const queryClient = useQueryClient();
  const reset = useMutation({
    mutationFn: resetDemo,
    onSuccess: () => queryClient.invalidateQueries(),
  });

  const [asking, setAsking] = useState(false);

  return (
    <div>
      <button
        type="button"
        onClick={() => {
          reset.reset();
          setAsking(true);
        }}
        data-tip="Reset demo data"
        className="quiet touch tip tip-small relative flex h-10 w-full items-center whitespace-nowrap gap-[11px] rounded-[11px] px-[11px] text-muted small:mx-auto small:size-10 small:justify-center small:px-0"
      >
        <Icon name="reset" />
        <span className="small:sr-only">Reset demo data</span>
      </button>
      {asking && (
        <Confirm
          title="Put the sample back?"
          text="All lots, people and steps become the sample again, for everyone who uses this demo."
          action="Put it back"
          busy="Putting back"
          mutation={reset}
          onConfirm={() =>
            reset.mutate(undefined, {
              onSuccess: () => {
                setAsking(false);
                toast('The sample is back.');
              },
            })
          }
          onClose={() => setAsking(false)}
        />
      )}
    </div>
  );
}
