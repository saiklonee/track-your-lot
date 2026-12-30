import { Icon } from './icon';

/** Shown from the click on "3D" until the first picture is ready. */
export function Loading3D() {
  return (
    <div
      role="status"
      className="flex min-h-[60dvh] flex-1 flex-col items-center justify-center gap-4 bg-panel text-center"
    >
      <span className="text-accent">
        <Icon name="box" size={32} />
      </span>
      <p className="font-medium">Building the 3D factory…</p>
      <div className="h-1.5 w-48 overflow-hidden rounded-full bg-[color-mix(in_srgb,currentColor_15%,transparent)]">
        <div className="working h-full w-1/3 rounded-full bg-accent" />
      </div>
    </div>
  );
}
