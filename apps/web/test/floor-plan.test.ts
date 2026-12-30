import { nextStage, stages } from '@track-your-lot/shared';
import { expect, test } from 'vitest';
import {
  cartSpot,
  cartsPerRoom,
  roomOf,
  rooms,
  routeToNextRoom,
} from '../lib/floor-plan';

test('every stage has its own room', () => {
  expect(new Set(rooms.map(({ x, z }) => `${x} ${z}`)).size).toBe(6);
});

test('every place for a cart is inside its room', () => {
  for (const stage of stages) {
    for (let place = 0; place < cartsPerRoom; place++) {
      const spot = cartSpot(stage, place);
      expect(Math.abs(spot.x - roomOf(stage).x)).toBeLessThan(5.7);
      expect(Math.abs(spot.z - roomOf(stage).z)).toBeLessThan(4.2);
    }
  }
});

test('a cart leaves through the aisle and ends in the next room', () => {
  for (const stage of stages) {
    const next = nextStage(stage);
    if (!next) continue;
    const to = cartSpot(next, 1);
    const route = routeToNextRoom(cartSpot(stage, 0), stage, to);
    expect(route.at(-1)).toEqual(to);
    // The first two points are in the aisle, between the two rows of rooms.
    expect(route.slice(0, 2).every(({ z }) => Math.abs(z) < 2)).toBe(true);
  }
});
