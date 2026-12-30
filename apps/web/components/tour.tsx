'use client';

import gsap from 'gsap';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { seconds } from '../lib/motion';

const seenKey = 'tour-seen';

export function hasSeenTour() {
  try {
    return localStorage.getItem(seenKey) === 'yes';
  } catch {
    // Some private windows refuse this. Do not start the tour every time.
    return true;
  }
}

export function rememberTour() {
  try {
    localStorage.setItem(seenKey, 'yes');
  } catch {
    // Nothing to do: see above.
  }
}

interface Step {
  title: string;
  text: string;
  /** The first of these parts that is on the screen gets the light. */
  targets?: string[];
  opensLot?: boolean;
}

const steps: Step[] = [
  {
    title: 'Welcome to a factory floor',
    text: 'A garment factory makes clothes in batches, called lots. This board shows where every lot is, and where pieces went missing. The factories, people and lots are made up.',
  },
  {
    title: 'Step by step, left to right',
    text: 'A lot starts in cutting and ends in dispatch. It moves one step at a time and never goes back. Below each step is the supervisor who looks after it. Every factory can choose its own steps in the settings.',
    targets: ['[data-tour="columns"]'],
  },
  {
    title: 'One card is one lot',
    text: 'The picture is the garment in its own fabric, and the logo is the company that ordered it. Orange means one thing only: pieces are missing. "20 short" means that 20 pieces went in and never came out.',
    targets: ['[data-short]', '[data-lot]'],
  },
  {
    title: 'Where did they go?',
    text: 'Open a lot to see its history: who had it, what came in and what went out. So every missing piece has a stage and a name.',
    targets: ['[data-tour="panel"]', '[data-short]', '[data-lot]'],
    opensLot: true,
  },
  {
    title: 'Move a lot',
    text: 'Drag a card to the next column with the mouse, or open it. Say how many pieces are leaving. The app tells you what will be marked short before you save.',
    targets: ['[data-short]', '[data-lot]'],
  },
  {
    title: 'Find what matters',
    text: 'Show only the lots with missing pieces, search, or choose a buyer. The totals always match the cards you see.',
    targets: ['[data-tour="tabs"]'],
  },
  {
    title: 'How it is built',
    text: 'Next.js and React, an Express API and a Postgres database. A move locks its lot, so two people can never move it at the same time. Try anything, also the 3D view at the top: "Reset demo data" puts the lots back.',
  },
];

export function Tour({
  onShowLot,
  onClose,
}: {
  onShowLot: (show: boolean) => void;
  onClose: () => void;
}) {
  const [index, setIndex] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const light = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const nextButton = useRef<HTMLButtonElement>(null);
  const placed = useRef(false);

  const step = steps[index]!;
  const isLast = index === steps.length - 1;

  const go = (to: number) => {
    onShowLot(steps[to]!.opensLot ?? false);
    setIndex(to);
  };

  // A modal dialog keeps the keyboard inside, and the page behind it still.
  useLayoutEffect(() => {
    dialog.current!.showModal();
    nextButton.current!.focus();
  }, []);

  useLayoutEffect(() => {
    const target = steps[index]!.targets?.map((selector) =>
      document.querySelector<HTMLElement>(selector),
    ).find((element) => element !== null);
    target?.scrollIntoView({ block: 'center', inline: 'center' });

    const place = (length: number) => {
      if (!card.current) return;
      const hole = findHole(target);
      const { offsetWidth, offsetHeight } = card.current;
      const motion = {
        duration: length,
        ease: 'power3.inOut',
        overwrite: true,
      };
      gsap.to(light.current, { ...hole, ...motion });
      gsap.to(card.current, {
        ...findRoom(hole, offsetWidth, offsetHeight),
        ...motion,
      });
    };

    place(placed.current ? seconds(0.5) : 0);
    if (!placed.current) {
      gsap.fromTo(
        dialog.current,
        { opacity: 0 },
        { opacity: 1, duration: seconds(0.3) },
      );
    }
    placed.current = true;

    // The lot panel is still sliding in, so look again when it has stopped.
    const sliding = target?.getAnimations() ?? [];
    if (sliding.length > 0) {
      void Promise.allSettled(sliding.map((a) => a.finished)).then(() =>
        place(seconds(0.2)),
      );
    }
    const onResize = () => place(0);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [index]);

  // Left and right arrows work too.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight' && !isLast) go(index + 1);
      if (event.key === 'ArrowLeft' && index > 0) go(index - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <dialog
      ref={dialog}
      aria-labelledby="tour-title"
      aria-describedby="tour-text"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="fixed inset-0 size-full max-h-none max-w-none overflow-hidden bg-transparent text-ink backdrop:bg-transparent"
    >
      <div ref={light} aria-hidden="true" className="spotlight" />
      <div
        ref={card}
        className="floating fixed top-0 left-0 w-[340px] max-w-[calc(100vw-24px)] rounded-2xl p-5"
      >
        <p className="text-[13px] text-muted">
          {index + 1} of {steps.length}
        </p>
        <div aria-live="polite">
          <h2 id="tour-title" className="big mt-1 text-[19px] leading-[1.25]">
            {step.title}
          </h2>
          <p id="tour-text" className="mt-2 text-[15px] text-muted">
            {step.text}
          </p>
        </div>
        {isLast && (
          <a
            href="https://github.com/saiklonee/track-your-lot"
            target="_blank"
            rel="noreferrer"
            className="touch mt-3 inline-flex items-center font-semibold text-accent underline underline-offset-4"
          >
            See the code on GitHub
          </a>
        )}
        <div className="mt-5 flex items-center gap-2">
          {!isLast && (
            <button
              type="button"
              onClick={onClose}
              className="quiet touch -ml-3 h-10 rounded-[11px] px-3 text-muted"
            >
              Skip the tour
            </button>
          )}
          <span className="flex-1" />
          {index > 0 && (
            <button
              type="button"
              onClick={() => go(index - 1)}
              className="raised touch h-10 rounded-[11px] px-4 font-semibold"
            >
              Back
            </button>
          )}
          <button
            ref={nextButton}
            type="button"
            onClick={() => (isLast ? onClose() : go(index + 1))}
            className="go touch h-10 rounded-[11px] px-4 font-semibold"
          >
            {isLast ? 'Try it' : 'Next'}
          </button>
        </div>
      </div>
    </dialog>
  );
}

interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** The part of the target that is on the screen, with a little room around it. */
function findHole(target: HTMLElement | undefined): Box {
  if (!target) {
    return { x: innerWidth / 2, y: innerHeight / 2, width: 0, height: 0 };
  }
  const { left, top, right, bottom } = target.getBoundingClientRect();
  const x = Math.max(left - 6, 4);
  const y = Math.max(top - 6, 4);
  return {
    x,
    y,
    width: Math.min(right + 6, innerWidth - 4) - x,
    height: Math.min(bottom + 6, innerHeight - 4) - y,
  };
}

/** A place for the text next to the light: right, left, below or above it. */
function findRoom(hole: Box, width: number, height: number) {
  const gap = 14;
  const edge = 12;
  const maxX = innerWidth - width - edge;
  const maxY = innerHeight - height - edge;
  const center = { x: maxX / 2 + edge / 2, y: maxY / 2 + edge / 2 };
  if (hole.width === 0) return center;

  const besideY = Math.max(edge, Math.min(hole.y, maxY));
  const underX = Math.max(edge, Math.min(hole.x, maxX));
  const places = [
    { x: hole.x + hole.width + gap, y: besideY },
    { x: hole.x - width - gap, y: besideY },
    { x: underX, y: hole.y + hole.height + gap },
    { x: underX, y: hole.y - height - gap },
  ];
  const free = places.find(
    ({ x, y }) => x >= edge && x <= maxX && y >= edge && y <= maxY,
  );
  // The target fills the screen, so the text goes on top of it, at the bottom.
  return free ?? { x: center.x, y: maxY - edge };
}
