import type { Stage } from '@track-your-lot/shared';

/** A place on the factory floor. The height is not needed: carts stay on the ground. */
export interface Spot {
  x: number;
  z: number;
}

/** One room for one stage. "side" points away from the aisle. */
export interface Room extends Spot {
  stage: Stage;
  side: -1 | 1;
}

/** A room has places for this many carts. The rest are on the board. */
export const cartsPerRoom = 4;
const roomWidth = 12.5;

const perRow = (stageCount: number) => Math.ceil(stageCount / 2);

/** From the middle of the building to its left or right end. */
export const halfWidth = (stageCount: number) =>
  (perRow(stageCount) * roomWidth) / 2;

/**
 * Work flows to the right along the back row, then to the left along the front
 * row, with an aisle between them. So the last room is next to the first.
 */
export function planRooms(stages: Stage[]): Room[] {
  const inBack = perRow(stages.length);
  return stages.map((stage, step) => {
    const isBack = step < inBack;
    const column = isBack ? step : stages.length - 1 - step;
    return {
      stage,
      side: isBack ? -1 : 1,
      x: (column - (inBack - 1) / 2) * roomWidth,
      z: isBack ? -6.7 : 6.7,
    };
  });
}

export function cartSpot(room: Room, place: number): Spot {
  return { x: room.x - 3.9 + place * 2.6, z: room.z - room.side * 3.05 };
}

/** The way to the next room: out to the aisle, along it, and in to the new spot. */
export function routeToNextRoom(from: Spot, leaving: Room, to: Spot): Spot[] {
  // Each direction has its own lane, so carts do not meet.
  const lane = leaving.side * 0.8;
  return [{ x: from.x, z: lane }, { x: to.x, z: lane }, to];
}
