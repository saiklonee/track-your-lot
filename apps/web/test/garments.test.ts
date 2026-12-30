import { expect, test } from 'vitest';
import seed from '../../api/db/seed.json' with { type: 'json' };
import { garmentKind } from '../lib/garments';
import { buyerBrands, cloth } from '../lib/looks';

test.each([
  ['Mustard tee', 'tee'],
  ['T-shirt', 'tee'],
  ['Denim shirt', 'shirt'],
  ['Kids frock', 'dress'],
  ['Navy chinos', 'trousers'],
  ['Fleece jacket', 'jacket'],
  ['Something new', 'tee'],
])('%s is drawn as %s', (name, kind) => {
  expect(garmentKind(name)).toBe(kind);
});

test('every buyer in the sample has a logo, and every fabric a pattern', () => {
  for (const { buyer, fabric } of seed.flatMap((factory) => factory.lots)) {
    expect(buyerBrands, buyer).toHaveProperty([buyer]);
    expect(cloth, fabric).toHaveProperty(fabric);
  }
});
