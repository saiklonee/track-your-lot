import { mostStages, type Stage } from '@track-your-lot/shared';
import { describe, expect, test } from 'vitest';
import {
  cartSpot,
  cartsPerRoom,
  halfWidth,
  planRooms,
  routeToNextRoom,
} from '../lib/floor-plan';

const makeStages = (count: number): Stage[] =>
  Array.from({ length: count }, (_, i) => ({
    key: `step ${i}`,
    name: `step ${i}`,
    icon: 'cutting',
    supervisor: { id: 1, name: 'Ramesh', role: 'supervisor', face: 'crop' },
  }));

// A factory can have from 2 to 10 steps.
const counts = Array.from({ length: mostStages - 1 }, (_, i) => i + 2);

describe.each(counts)('with %i steps', (count) => {
  const rooms = planRooms(makeStages(count));

  test('every stage has its own room, inside the building', () => {
    expect(new Set(rooms.map(({ x, z }) => `${x} ${z}`)).size).toBe(count);
    for (const { x } of rooms) {
      expect(Math.abs(x) + 6.25).toBeLessThanOrEqual(halfWidth(count));
    }
  });

  test('the last room is next to the first', () => {
    expect(rooms.at(-1)!.x).toBe(rooms[0]!.x);
    expect(rooms.at(-1)!.side).toBe(1);
  });

  test('every place for a cart is inside its room', () => {
    for (const room of rooms) {
      for (let place = 0; place < cartsPerRoom; place++) {
        const spot = cartSpot(room, place);
        expect(Math.abs(spot.x - room.x)).toBeLessThan(5.7);
        expect(Math.abs(spot.z - room.z)).toBeLessThan(4.2);
      }
    }
  });

  test('a cart leaves through the aisle and ends in the next room', () => {
    rooms.slice(1).forEach((next, i) => {
      const to = cartSpot(next, 1);
      const route = routeToNextRoom(cartSpot(rooms[i]!, 0), rooms[i]!, to);
      expect(route.at(-1)).toEqual(to);
      // The first two points are in the aisle, between the two rows of rooms.
      expect(route.slice(0, 2).every(({ z }) => Math.abs(z) < 2)).toBe(true);
    });
  });
});
