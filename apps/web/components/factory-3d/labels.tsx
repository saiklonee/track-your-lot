import { useFrame } from '@react-three/fiber';
import { piecesShort, type Lot } from '@track-your-lot/shared';
import type { RefObject } from 'react';
import { Vector3, type Group } from 'three';
import { cartsPerRoom, type Room } from '../../lib/floor-plan';
import { Icon } from '../icon';

export type Carts = RefObject<Map<number, Group>>;
const point = new Vector3();
/** Asking the browser for a width is slow, so every label is measured once. */
const halfWidths = new WeakMap<HTMLElement, number>();

/**
 * Keeps the words above the things in the scene. The words are normal HTML, so
 * they stay sharp, and screen readers and the keyboard can use them.
 * Each one says where it belongs: data-at="x y z" or data-cart="lot id".
 */
export function LabelMover({
  labels,
  carts,
}: {
  labels: RefObject<HTMLDivElement | null>;
  carts: Carts;
}) {
  useFrame(({ camera, size }) => {
    for (const label of labels.current?.children ?? []) {
      if (!(label instanceof HTMLElement)) continue;
      const { at, cart } = label.dataset;
      if (at) {
        const [x, y, z] = at.split(' ').map(Number);
        point.set(x!, y!, z!);
      } else {
        const group = carts.current.get(Number(cart))?.children[0];
        if (!group) continue;
        point.copy(group.position).setY(2.35);
      }
      point.project(camera);

      // A word at the edge of a small screen stays readable.
      if (!halfWidths.has(label)) {
        halfWidths.set(label, label.offsetWidth / 2 + 6);
      }
      const half = halfWidths.get(label)!;
      let x = ((point.x + 1) / 2) * size.width;
      if (x > 0 && x < size.width) {
        x = Math.min(size.width - half, Math.max(half, x));
      }
      const y = ((1 - point.y) / 2) * size.height;
      label.style.setProperty(
        'transform',
        `translate(${x}px, ${y}px) translate(-50%, -50%)`,
      );
    }
  });
  return null;
}

const label =
  'absolute top-0 left-0 flex items-center gap-1.5 whitespace-nowrap will-change-transform';
const yellow =
  'rounded-lg bg-[#ffd21f] px-2 py-0.5 font-semibold text-[#251c00]';

export function Labels({
  lots,
  rooms,
  half,
  onChoose,
  onHover,
  onShowBoard,
  ref,
}: {
  lots: Lot[];
  rooms: Room[];
  half: number;
  onChoose: (lotId: number) => void;
  onHover: (lotId: number | undefined) => void;
  onShowBoard: () => void;
  ref: RefObject<HTMLDivElement | null>;
}) {
  const nameOf = (key: string) =>
    rooms.find((room) => room.stage.key === key)?.stage.name;
  return (
    <div
      ref={ref}
      className="pointer-events-none absolute inset-0 overflow-hidden text-[13px] max-sm:text-xs"
    >
      {rooms.map(({ stage, side, x, z }) => {
        return (
          <span
            key={stage.key}
            data-at={`${x + 5.2} 3.2 ${z - side * 3.1}`}
            className={`${label} ${yellow} max-sm:hidden`}
          >
            <Icon name="supervisor" size={14} />
            {stage.supervisor.name}
          </span>
        );
      })}

      <span
        data-at={`${0.45 - half} 1.7 -3.1`}
        className={`${label} rounded-xl bg-[#8bb8ff] px-3 py-1.5 font-semibold text-[#06182f] max-sm:hidden`}
      >
        <Icon name="play" size={14} />
        Start
      </span>
      <span
        data-at={`${-1.75 - half} 0.2 2.7`}
        className={`${label} rounded-xl bg-[#f1f4f3] px-3 py-1.5 font-semibold text-[#151a19] max-sm:hidden`}
      >
        <Icon name="flag" size={14} />
        End
      </span>

      {lots.map((lot) => {
        const short = piecesShort(lot);
        return (
          <button
            key={lot.id}
            id={`lot-${lot.id}`}
            type="button"
            data-cart={lot.id}
            aria-label={`Lot ${lot.lotNumber}, ${lot.garment}, in ${nameOf(lot.currentStage)}${short > 0 ? `, ${short} short` : ''}`}
            onClick={() => onChoose(lot.id)}
            onFocus={() => onHover(lot.id)}
            onBlur={() => onHover(undefined)}
            // A lot without missing pieces shows its name only to the keyboard.
            className={`${label} rounded-lg px-2 py-0.5 font-semibold ${short > 0 ? 'pointer-events-auto bg-[#f7ab4a] text-[#2b1700]' : 'raised opacity-0 focus:opacity-100'}`}
          >
            {short > 0 ? (
              <>
                <Icon name="warning" size={14} />
                {short.toLocaleString('en-IN')} short
              </>
            ) : (
              `Lot ${lot.lotNumber}`
            )}
          </button>
        );
      })}

      {rooms.map(({ stage, side, x, z }) => {
        const count = lots.filter(
          (lot) => lot.currentStage === stage.key,
        ).length;
        const hidden = count - cartsPerRoom;
        const at = side < 0 ? `${x} 3.3 ${z - 4.1}` : `${x} -0.4 ${z + 5.6}`;
        return (
          <div
            key={stage.key}
            data-at={at}
            className={`${label} raised rounded-[11px] px-3 py-1.5 font-[550] max-sm:px-2 max-sm:py-1`}
          >
            <span className="text-accent">
              <Icon name={stage.icon} />
            </span>
            <span className="first-letter:uppercase">{stage.name}</span>
            <span className="font-normal text-muted">{count}</span>
            {hidden > 0 && (
              <button
                type="button"
                onClick={onShowBoard}
                aria-label={`${hidden} more in ${stage.name}, see the board`}
                className="pointer-events-auto text-accent underline underline-offset-2"
              >
                +{hidden} more
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}
