/** The words on a button while it saves, with a turning circle in front of them. */
export function Busy({ children }: { children: string }) {
  return (
    <span className="inline-flex items-center justify-center gap-2">
      <svg
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        aria-hidden="true"
        className="animate-spin motion-reduce:animate-none"
      >
        <circle cx="8" cy="8" r="6" opacity=".3" />
        <path d="M8 2a6 6 0 0 1 6 6" />
      </svg>
      {children}
    </span>
  );
}
