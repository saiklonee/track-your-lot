import { stages, type Stage } from '@track-your-lot/shared';

/** A place on the factory floor. The height is not needed: carts stay on the ground. */
export interface Spot {
  x: number;
  z: number;
}

/** A room has places for this many carts. The rest are on the board. */
export const cartsPerRoom = 4;

/**
 * Work flows to the right along the back row, then to the left along the front
 * row, with an aisle between them. "side" points away from the aisle.
 */
export const rooms = stages.map((stage, step) => {
  const isBack = step < 3;
  return {
    stage,
    side: isBack ? -1 : 1,
    x: (isBack ? step - 1 : 4 - step) * 12.5,
    z: isBack ? -6.7 : 6.7,
  };
});

export const roomOf = (stage: Stage) => rooms[stages.indexOf(stage)]!;

export function cartSpot(stage: Stage, place: number): Spot {
  const room = roomOf(stage);
  return { x: room.x - 3.9 + place * 2.6, z: room.z - room.side * 3.05 };
}

/** The way to the next room: out to the aisle, along it, and in to the new spot. */
export function routeToNextRoom(from: Spot, leaving: Stage, to: Spot): Spot[] {
  // Each direction has its own lane, so carts do not meet.
  const lane = stages.indexOf(leaving) < 3 ? -0.8 : 0.8;
  return [{ x: from.x, z: lane }, { x: to.x, z: lane }, to];
}
