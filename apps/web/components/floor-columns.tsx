'use client';

import {
  nextStage,
  stageName,
  stages,
  type Board,
  type Lot,
  type Stage,
} from '@track-your-lot/shared';
import gsap from 'gsap';
import { Draggable } from 'gsap/Draggable';
import {
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { seconds } from '../lib/motion';
import { LotCard } from './lot-card';
import { StageRing } from './tiles';

gsap.registerPlugin(Draggable);

/** Where a dragged lot may go, and whether it is there now. */
interface Drop {
  stage: Stage;
  over: boolean;
}

export function FloorColumns({
  lots,
  supervisors,
  chosenId,
  onChoose,
  onDrop,
}: {
  lots: Lot[];
  supervisors: Board['supervisors'];
  chosenId: number | undefined;
  onChoose: (lotId: number) => void;
  onDrop: (lotId: number) => void;
}) {
  const grid = useRef<HTMLDivElement>(null);
  const [drop, setDrop] = useState<Drop>();
  useGlidingCards(grid);

  return (
    <div className="-mx-1 grid min-h-0 flex-1 overflow-x-auto px-1">
      <div
        ref={grid}
        data-tour="columns"
        className="relative grid min-w-[1060px] grid-cols-6 gap-2.5"
      >
        {stages.map((stage, step) => {
          const inStage = lots.filter((lot) => lot.currentStage === stage);
          const pieces = inStage.reduce((sum, l) => sum + l.currentPieces, 0);
          const supervisor = supervisors.find((s) => s.stage === stage);
          const isTarget = drop?.stage === stage;
          let edge = 'outlined';
          if (isTarget) edge = 'outline-2 -outline-offset-2 outline-accent';
          if (isTarget && !drop.over) edge += ' outline-dashed';

          return (
            <section
              key={stage}
              data-stage={stage}
              aria-label={stageName(stage)}
              className={`flex flex-col rounded-2xl bg-col px-2 pb-2 ${edge}`}
            >
              <h2 className="flex h-[46px] items-center gap-2 px-1.5 font-[550]">
                <StageRing step={step} />
                <span className="first-letter:uppercase">
                  {stageName(stage)}
                </span>
                <span className="font-normal text-muted">{inStage.length}</span>
              </h2>
              <div className="flex min-h-[120px] flex-1 flex-col gap-2">
                {inStage.map((lot) => (
                  <DraggableCard
                    key={lot.id}
                    lot={lot}
                    chosen={lot.id === chosenId}
                    onChoose={() => onChoose(lot.id)}
                    onDrag={setDrop}
                    onDrop={() => onDrop(lot.id)}
                  />
                ))}
                {inStage.length === 0 && !isTarget && (
                  <p className="px-2 py-[22px] text-center text-[13px] text-muted">
                    No lots here.
                  </p>
                )}
                {isTarget && (
                  <p className="px-2 py-[22px] text-center text-[13px] font-semibold text-accent">
                    Drop it here
                  </p>
                )}
              </div>
              <div className="outlined mt-2.5 flex h-[42px] items-center justify-between rounded-[11px] bg-well px-3 text-[13px] text-muted">
                <span>{supervisor?.name}</span>
                <span>{pieces.toLocaleString('en-IN')} pcs</span>
              </div>
            </section>
          );
        })}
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
  useEffect(() => {
    const observer = new ResizeObserver(() => measure());
    observer.observe(grid.current!);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- it only reads refs
  }, []);
}

function DraggableCard({
  lot,
  chosen,
  onChoose,
  onDrag,
  onDrop,
}: {
  lot: Lot;
  chosen: boolean;
  onChoose: () => void;
  onDrag: (drop: Drop | undefined) => void;
  onDrop: () => void;
}) {
  const card = useRef<HTMLDivElement>(null);
  const drag = useRef<Draggable>(null);
  const next = nextStage(lot.currentStage);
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
      autoScroll: 1,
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
