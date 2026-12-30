'use client';

import gsap from 'gsap';
import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { seconds } from '../lib/motion';

export const glideSeconds = 0.35;

const chosenOne = '[aria-pressed="true"], [aria-current="page"]';

/**
 * A group of buttons where the raised background glides to the chosen one.
 * It looks for the button with aria-pressed="true", or for the link to this page.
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
    const chosen = group.current?.querySelector<HTMLElement>(chosenOne);
    const to: gsap.TweenVars = chosen
      ? {
          autoAlpha: 1,
          x: chosen.offsetLeft,
          y: chosen.offsetTop,
          width: chosen.offsetWidth,
          height: chosen.offsetHeight,
        }
      : { autoAlpha: 0 };
    gsap.to(pill.current, {
      ...to,
      duration: length,
      ease: 'power3.out',
      overwrite: true,
    });
    return chosen ?? null;
  };

  // Runs after every render, and glides only when another button is chosen.
  useLayoutEffect(() => {
    const before = lastChosen.current;
    const chosen = group.current?.querySelector<HTMLElement>(chosenOne);
    if (before && chosen === before) return;
    lastChosen.current = place(before ? seconds(glideSeconds) : 0);
  });

  // The buttons change size when the font arrives or the window changes.
  // A layout effect stops in time when the group goes away. An effect is too late.
  useLayoutEffect(() => {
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
