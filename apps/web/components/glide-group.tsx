'use client';

import gsap from 'gsap';
import { useEffect, useLayoutEffect, useRef, type ReactNode } from 'react';
import { seconds } from '../lib/motion';

export const glideSeconds = 0.35;

/**
 * A group of buttons where the raised background glides to the chosen one.
 * It looks for the button with aria-pressed="true".
 */
export function GlideGroup({
  label,
  className,
  pillClassName,
  children,
}: {
  label: string;
  className: string;
  /** The round corners, the same as those of the buttons. */
  pillClassName: string;
  children: ReactNode;
}) {
  const group = useRef<HTMLDivElement>(null);
  const pill = useRef<HTMLSpanElement>(null);
  const lastChosen = useRef<HTMLElement>(null);

  const place = (length: number) => {
    const chosen = group.current?.querySelector<HTMLElement>(
      '[aria-pressed="true"]',
    );
    gsap.to(pill.current, {
      autoAlpha: chosen ? 1 : 0,
      ...(chosen && {
        x: chosen.offsetLeft,
        y: chosen.offsetTop,
        width: chosen.offsetWidth,
        height: chosen.offsetHeight,
      }),
      duration: length,
      ease: 'power3.out',
      overwrite: true,
    });
    return chosen ?? null;
  };

  // Runs after every render, and glides only when another button is chosen.
  useLayoutEffect(() => {
    const before = lastChosen.current;
    const chosen = group.current?.querySelector<HTMLElement>(
      '[aria-pressed="true"]',
    );
    if (before && chosen === before) return;
    lastChosen.current = place(before ? seconds(glideSeconds) : 0);
  });

  // The buttons change size when the font arrives or the window changes.
  useEffect(() => {
    const observer = new ResizeObserver(() => {
      if (!gsap.isTweening(pill.current)) place(0);
    });
    observer.observe(group.current!);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={group}
      role="group"
      aria-label={label}
      className={`relative ${className}`}
    >
      <span
        ref={pill}
        aria-hidden="true"
        className={`raised invisible absolute top-0 left-0 ${pillClassName}`}
      />
      {children}
    </div>
  );
}
