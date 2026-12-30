import { stages } from '@track-your-lot/shared';

/** A grey shape that stands where something is about to appear. */
function Bone({ className }: { className: string }) {
  return <span className={`skeleton block ${className}`} />;
}

/** The factory floor before the lots arrive, in the same places and sizes. */
export function BoardSkeleton() {
  return (
    <div aria-hidden="true" className="-mx-1 grid flex-1 overflow-hidden px-1">
      <div className="grid min-w-[1060px] grid-cols-6 gap-2.5">
        {stages.map((stage, step) => (
          <div
            key={stage}
            className="outlined flex flex-col rounded-2xl bg-col px-2 pb-2"
          >
            <div className="flex h-[46px] items-center gap-2 px-1.5">
              <Bone className="size-4 rounded-full" />
              <Bone className="h-3.5 w-20 rounded" />
            </div>
            <div className="flex flex-1 flex-col gap-2">
              {Array.from({ length: step === 0 ? 3 : 2 }, (_, card) => (
                <div key={card} className="raised rounded-[13px] p-[11px]">
                  <div className="flex items-center gap-2.5">
                    <Bone className="size-9 rounded-[9px]" />
                    <div className="grid gap-2">
                      <Bone className="h-3.5 w-14 rounded" />
                      <Bone className="h-3 w-20 rounded" />
                    </div>
                  </div>
                  <div className="mt-3 flex h-6 items-center">
                    <Bone className="h-3.5 w-16 rounded" />
                  </div>
                </div>
              ))}
            </div>
            <Bone className="mt-2.5 h-[42px] rounded-[11px]" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function FactorySkeleton() {
  return (
    <div
      aria-hidden="true"
      className="raised flex items-center gap-[11px] rounded-[13px] px-[11px] py-[9px] small:justify-center small:p-1.5"
    >
      <Bone className="size-[34px] rounded-[9px]" />
      <div className="grid h-[38px] content-center gap-2 small:hidden">
        <Bone className="h-3.5 w-32 rounded" />
        <Bone className="h-3 w-16 rounded" />
      </div>
    </div>
  );
}

export function BuyersSkeleton() {
  return (
    <div aria-hidden="true" className="flex gap-[3px] lg:flex-col">
      {['w-20', 'w-24', 'w-16', 'w-28', 'w-20'].map((width, row) => (
        <div
          key={row}
          className="flex h-10 shrink-0 items-center gap-[11px] px-[11px] small:justify-center"
        >
          <Bone className="size-6 shrink-0 rounded-[7px]" />
          <Bone className={`h-3.5 rounded small:hidden ${width}`} />
        </div>
      ))}
    </div>
  );
}

export function HistorySkeleton() {
  return (
    <div aria-hidden="true" className="mt-[22px]">
      <Bone className="h-3.5 w-16 rounded" />
      {[1, 2].map((row) => (
        <div
          key={row}
          className="flex justify-between border-b border-line py-3"
        >
          <div className="grid h-[38px] content-center gap-2 small:hidden">
            <Bone className="h-3.5 w-24 rounded" />
            <Bone className="h-3 w-28 rounded" />
          </div>
          <Bone className="mt-1 h-3.5 w-24 rounded" />
        </div>
      ))}
    </div>
  );
}

export function PhoneSkeleton() {
  return (
    <div aria-hidden="true" className="flex min-h-[calc(100dvh-52px)] flex-col">
      <div className="flex items-center gap-3.5">
        <Bone className="size-[60px] rounded-[15px]" />
        <div className="grid gap-2.5">
          <Bone className="h-6 w-28 rounded" />
          <Bone className="h-4 w-44 rounded" />
        </div>
      </div>
      <Bone className="mt-[26px] h-1.5 rounded-full" />
      <Bone className="mt-[62px] h-[322px] rounded-[22px]" />
      <Bone className="mt-3.5 h-[52px] rounded-[15px]" />
      <Bone className="mt-auto h-[60px] rounded-[17px]" />
    </div>
  );
}
