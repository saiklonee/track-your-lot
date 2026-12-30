'use client';

import { nextStage, type Lot, type Stage } from '@track-your-lot/shared';
import gsap from 'gsap';
import { Draggable } from 'gsap/Draggable';
import Link from 'next/link';
import {
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { seconds } from '../lib/motion';
import { Face } from './face';
import { Icon } from './icon';
import { LotCard } from './lot-card';

gsap.registerPlugin(Draggable);

/** Where a dragged lot may go, and whether it is there now. */
interface Drop {
  /** The key of the stage. */
  stage: string;
  over: boolean;
}

export function FloorColumns({
  factoryId,
  lots,
  stages,
  chosenId,
  onChoose,
  onDrop,
}: {
  factoryId: string;
  lots: Lot[];
  stages: Stage[];
  chosenId: number | undefined;
  onChoose: (lotId: number) => void;
  onDrop: (lotId: number) => void;
}) {
  const grid = useRef<HTMLDivElement>(null);
  const [drop, setDrop] = useState<Drop>();
  useGlidingCards(grid);

  const inStage = (key: string) => lots.filter((l) => l.currentStage === key);
  const countIn = (key: string) =>
    inStage(key).reduce((sum, lot) => sum + lot.currentPieces, 0);

  // The frames, the names, the lots and the people are four grids with the same
  // columns. That way only the lots scroll, and a card can glide between columns.
  const columns = {
    gridTemplateColumns: `repeat(${stages.length}, minmax(0, 1fr))`,
  };

  return (
    <div className="-mx-1 flex min-h-0 flex-1 overflow-x-auto overflow-y-hidden px-1 lg:-mr-2.5 lg:pr-2.5">
      <div
        data-tour="columns"
        className="relative flex flex-1 flex-col"
        style={{ minWidth: stages.length * 180 - 10 }}
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 grid gap-2.5"
          style={columns}
        >
          {stages.map(({ key }) => {
            let edge = 'outlined';
            if (drop?.stage === key) {
              edge = 'outline-2 -outline-offset-2 outline-accent';
              if (!drop.over) edge += ' outline-dashed';
            }
            return <div key={key} className={`rounded-2xl bg-col ${edge}`} />;
          })}
        </div>

        <div className="relative grid gap-2.5" style={columns}>
          {stages.map(({ key, name, icon }) => (
            <h2
              key={key}
              className="flex h-[43px] min-w-0 items-center gap-2 px-3.5 font-[550]"
            >
              <span className="text-accent">
                <Icon name={icon} size={18} />
              </span>
              <span className="truncate first-letter:uppercase">{name}</span>
              <span className="font-normal text-muted">
                {inStage(key).length}
              </span>
            </h2>
          ))}
        </div>

        {/* The scrollbar stands to the right of the columns, not in the last one. */}
        <div
          ref={grid}
          className="relative grid min-h-0 flex-1 gap-2.5 pt-[3px] pb-1 lg:-mr-2.5 lg:overflow-x-hidden lg:overflow-y-auto lg:[scrollbar-gutter:stable]"
          style={columns}
        >
          {stages.map(({ key, name }) => (
            <section
              key={key}
              data-stage={key}
              aria-label={name}
              className="flex min-h-[120px] min-w-0 flex-col gap-2 px-2"
            >
              {inStage(key).map((lot) => (
                <DraggableCard
                  key={lot.id}
                  lot={lot}
                  next={nextStage(stages, key)?.key}
                  chosen={lot.id === chosenId}
                  onChoose={() => onChoose(lot.id)}
                  onDrag={setDrop}
                  onDrop={() => onDrop(lot.id)}
                />
              ))}
              {inStage(key).length === 0 && drop?.stage !== key && (
                <p className="px-2 py-[22px] text-center text-[13px] text-muted">
                  No lots here.
                </p>
              )}
              {drop?.stage === key && (
                <p className="px-2 py-[22px] text-center text-[13px] font-semibold text-accent">
                  Drop it here
                </p>
              )}
            </section>
          ))}
        </div>

        <div className="relative grid gap-2.5 pt-1.5 pb-2" style={columns}>
          {stages.map(({ key, supervisor }) => (
            <Link
              key={key}
              href={`/factories/${factoryId}/people/${supervisor.id}`}
              className="outlined lift mx-2 flex h-[50px] shrink-0 items-center gap-2 rounded-[12px] bg-well px-2 text-[13px]"
            >
              <Face face={supervisor.face} size={34} />
              <span className="min-w-0 leading-[1.3]">
                <span className="block truncate font-semibold">
                  {supervisor.name}
                </span>
                <span className="block text-muted">
                  {countIn(key).toLocaleString('en-IN')} pcs
                </span>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * When a card gets a new place, it glides there from its old place.
 * React has already put it in the new place, so we start it from the old one.
 */
function useGlidingCards(grid: React.RefObject<HTMLDivElement | null>) {
  const places = useRef(new Map<string, { x: number; y: number }>());

  const measure = () => {
    const before = places.current;
    const cards = [
      ...grid.current!.querySelectorAll<HTMLElement>('[data-lot]'),
    ];
    // These numbers do not change while a card is dragged or gliding.
    places.current = new Map(
      cards.map((card) => [
        card.dataset.lot!,
        { x: card.offsetLeft, y: card.offsetTop },
      ]),
    );
    return { before, cards };
  };

  useLayoutEffect(() => {
    const { before, cards } = measure();
    const added: HTMLElement[] = [];
    for (const card of cards) {
      const from = before.get(card.dataset.lot!);
      const to = places.current.get(card.dataset.lot!)!;
      if (!from) {
        added.push(card);
      } else if (from.x !== to.x || from.y !== to.y) {
        gsap.fromTo(
          card,
          { x: from.x - to.x, y: from.y - to.y, zIndex: 5 },
          {
            x: 0,
            y: 0,
            duration: seconds(0.5),
            ease: 'power3.out',
            clearProps: 'zIndex',
            overwrite: true,
          },
        );
      }
    }
    if (added.length > 0) {
      gsap.fromTo(
        added,
        { autoAlpha: 0, y: 10 },
        {
          autoAlpha: 1,
          y: 0,
          duration: seconds(0.35),
          stagger: seconds(0.025),
          ease: 'power2.out',
        },
      );
    }
  });

  // A new window size moves every card. Remember that, but do not animate it.
  // A layout effect stops in time when the board goes away. An effect is too late.
  useLayoutEffect(() => {
    const observer = new ResizeObserver(() => measure());
    observer.observe(grid.current!);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- it only reads refs
  }, []);
}

function DraggableCard({
  lot,
  next,
  chosen,
  onChoose,
  onDrag,
  onDrop,
}: {
  lot: Lot;
  /** The key of the only stage it may go to. */
  next: string | undefined;
  chosen: boolean;
  onChoose: () => void;
  onDrag: (drop: Drop | undefined) => void;
  onDrop: () => void;
}) {
  const card = useRef<HTMLDivElement>(null);
  const drag = useRef<Draggable>(null);
  const report = useEffectEvent(onDrag);
  const dropped = useEffectEvent(onDrop);

  useEffect(() => {
    // Fingers scroll the board, so dragging is only for a mouse or a pen.
    if (!next || !window.matchMedia('(pointer: fine)').matches) return;
    const element = card.current!;
    const target = element
      .closest('[data-tour="columns"]')!
      .querySelector(`[data-stage="${next}"]`)!;
    let over = false;

    const [draggable] = Draggable.create(element, {
      dragClickables: true,
      minimumMovement: 6,
      cursor: 'grab',
      activeCursor: 'grabbing',
      onDragStart: () => report({ stage: next, over: false }),
      onDrag: () => {
        const isOver = draggable!.hitTest(target, '30%');
        if (isOver !== over) report({ stage: next, over: isOver });
        over = isOver;
      },
      onDragEnd: () => {
        report(undefined);
        // The lot really moves after the pieces are counted, so it goes back.
        gsap.to(element, {
          x: 0,
          y: 0,
          duration: seconds(0.4),
          ease: 'power3.out',
          clearProps: 'zIndex',
        });
        if (over) dropped();
        over = false;
      },
    });
    drag.current = draggable!;
    return () => {
      draggable!.kill();
    };
  }, [next]);

  return (
    <div ref={card} data-lot={lot.id} className="relative">
      <LotCard
        lot={lot}
        chosen={chosen}
        onChoose={() => {
          // Letting go after a drag also counts as a click. Ignore that one.
          if (drag.current && drag.current.timeSinceDrag() < 0.1) return;
          onChoose();
        }}
      />
    </div>
  );
}
