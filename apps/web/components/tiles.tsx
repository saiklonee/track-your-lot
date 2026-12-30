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

export function Logo() {
  return (
    <div className="flex items-center gap-2.5 px-1.5">
      <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true">
        <path
          d="M8.5 2H21a3 3 0 0 1 3 3v16a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3V8.5Z"
          fill="var(--ink)"
        />
        <circle cx="9" cy="9" r="2" fill="var(--canvas)" />
        <path
          d="M6.5 18h13"
          stroke="var(--canvas)"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeDasharray="3 3.4"
        />
      </svg>
      <span className="big text-[17px]">TrackYourLot</span>
    </div>
  );
}
