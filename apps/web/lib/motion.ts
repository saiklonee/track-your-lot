/** The length of a movement, or none at all for people who asked for less motion. */
export const seconds = (length: number) =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : length;
