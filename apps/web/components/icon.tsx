import { iconShapes, type IconName } from '../lib/icon-shapes';

/** A line icon in the colour of the text around it. Always next to words, so it is hidden from screen readers. */
export function Icon({ name, size = 16 }: { name: IconName; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="shrink-0"
      // Safe: the shapes are fixed text from our own file.
      dangerouslySetInnerHTML={{ __html: iconShapes[name] }}
    />
  );
}
