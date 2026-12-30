import { cloth } from '../lib/looks';

/** The lot's own fabric. People know a lot by its cloth before they read its number. */
export function ClothTile({
  fabric,
  className,
}: {
  fabric: string;
  className: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={`cloth shrink-0 ${className}`}
      style={{ background: cloth[fabric] }}
    />
  );
}

/** A ring that fills up from cutting (empty) to dispatch (full). */
export function StageRing({ step }: { step: number }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      aria-hidden="true"
      className="text-accent"
    >
      <circle cx="8" cy="8" r="6.6" strokeWidth="1.6" />
      <circle
        cx="8"
        cy="8"
        r="2.1"
        strokeWidth="4.2"
        strokeDasharray={`${(step / 5) * 13.2} 13.2`}
        transform="rotate(-90 8 8)"
      />
    </svg>
  );
}

/** The left half of the logo. The right half is its mirror image. */
const wing =
  'M0 22A22 22 0 0 1 37.6 6.4L110.4 78.6A19 19 0 0 1 110.4 105.4L62 153.5A61.5 61.5 0 0 1 0 92ZM62 153.5H98A9.5 9.5 0 0 1 107.5 163V224A22 22 0 0 1 70.5 239.5L36.6 205.4A19 19 0 0 1 36.6 178.6Z';

export function Logo() {
  return (
    <div className="flex items-center gap-2.5 px-1.5 small:px-0">
      <span className="grid size-8 shrink-0 place-items-center rounded-[9px] bg-[#0e61db]">
        <svg
          width="20"
          height="20"
          viewBox="0 0 246 246"
          fill="#fff"
          aria-hidden="true"
        >
          <path d={wing} />
          <path d={wing} transform="matrix(-1 0 0 1 246 0)" />
        </svg>
      </span>
      <span className="big text-[17px] small:sr-only">TrackYourLot</span>
    </div>
  );
}
