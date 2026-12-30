interface Garment {
  /** The outline. The fabric of the lot shows through it. */
  outline: string;
  /** Collars, zips and seams. */
  lines: string;
}

// Drawn on a square of 48 by 48.
export const garments = {
  tee: {
    outline:
      'M17 7L8 11 3 21l7 4 2-3v20h24V22l2 3 7-4-5-10-9-4c-2 4.5-12 4.5-14 0z',
    lines: 'M15.6 7.6c3 6 13.8 6 16.8 0M12 22v-5M36 22v-5',
  },
  polo: {
    outline: 'M17 6L8 11 3 21l7 4 2-3v20h24V22l2 3 7-4-5-10-9-5-7 3z',
    lines: 'M17 6l1 7 6-4 6 4 1-7M24 9v11M12 22v-5M36 22v-5',
  },
  shirt: {
    outline: 'M17 5L9 9 3.5 33l6.5 2 3-13v21h22V22l3 13 6.5-2L39 9l-8-4-7 3z',
    lines:
      'M17 5l1 7.500L24 8l6 4.500L31 5M24 8v35M27 18v.1M27 25v.1M27 32v.1M27 39v.1M13 22v-6M35 22v-6',
  },
  hoodie: {
    outline:
      'M16 10c0-8 16-8 16 0l7 3 5.5 22-6.5 2-3-12v18H13V25l-3 12-6.5-2L9 13z',
    lines:
      'M16 10c1 8 15 8 16 0M24 16v27M17 37l3-7h8l3 7zM21 16v5M27 16v5M13 25v-6M35 25v-6',
  },
  jacket: {
    outline: 'M16 5l-7 4-5.5 25 6.5 2 3-13v20h22V23l3 13 6.5-2L39 9l-7-4z',
    lines:
      'M16 5l1 6h14l1-6M24 11v32M13 39h22M16 28l4 5M32 28l-4 5M13 23v-6M35 23v-6',
  },
  pullover: {
    outline:
      'M17 6L9 10 3.5 34l6.5 2 3-13v20h22V23l3 13 6.5-2L39 10l-8-4c-2 4-12 4-14 0z',
    lines: 'M15.5 6.800c3 6 14 6 17 0M13 39.500h22M13 23v-6M35 23v-6',
  },
  cardigan: {
    outline: 'M17 5L9 9 3.5 33l6.5 2 3-13v21h22V22l3 13 6.5-2L39 9l-8-4-7 14z',
    lines:
      'M24 19v24M27 24v.1M27 30v.1M27 36v.1M13 39.500h22M13 22v-6M35 22v-6',
  },
  dress: {
    outline:
      'M18 5l-7 5-2 6 6 2 2-2 1 5L8 41c9 4 23 4 32 0L30 21l1-5 2 2 6-2-2-6-7-5c-2 4-10 4-12 0z',
    lines: 'M18 21h12M20 25l-4 17M28 25l4 17M24 25v18',
  },
  skirt: {
    outline: 'M15 7h18l8 32c-9 4.5-25 4.5-34 0z',
    lines: 'M14 12h20M19 16l-4 25M29 16l4 25M24 16v26',
  },
  trousers: {
    outline: 'M14 4h20l3.5 40H27l-3-26-3 26H10.500z',
    lines:
      'M13.7 8.500h20.600M24 8.500V18M18 8.500c0 4-1.5 5-4.6 5.500M30 8.500c0 4 1.5 5 4.6 5.5',
  },
  kurta: {
    outline:
      'M18 4l-9 4-5 22 6.5 1.500L14 19l-2.5 26h25L34 19l3.5 12.500L44 30 39 8l-9-4c-2 3-10 3-12 0z',
    lines: 'M17 4.500c2 4.5 12 4.5 14 0M22 8v11h4V8M12.5 36l-.8 9M35.5 36l.8 9',
  },
} satisfies Record<string, Garment>;

/** What someone can choose for a new lot. Each name leads to its own drawing. */
export const garmentNames = [
  'T-shirt',
  'Polo',
  'Shirt',
  'Hoodie',
  'Pullover',
  'Cardigan',
  'Jacket',
  'Dress',
  'Skirt',
  'Trousers',
  'Kurta',
];

// The first word that fits wins, so "T-shirt" comes before "shirt".
const words: [RegExp, keyof typeof garments][] = [
  [/hoodie/, 'hoodie'],
  [/polo/, 'polo'],
  [/cardigan/, 'cardigan'],
  [/pullover|sweater/, 'pullover'],
  [/jacket|coat/, 'jacket'],
  [/frock|dress/, 'dress'],
  [/skirt/, 'skirt'],
  [/chino|pyjama|trouser|jean/, 'trousers'],
  [/kurta/, 'kurta'],
  [/\btee\b|t-?shirt|jersey/, 'tee'],
  [/shirt|flannel|set/, 'shirt'],
];

/** "Denim shirt" gives a shirt. An unknown garment gives a T-shirt. */
export const garmentKind = (name: string) =>
  words.find(([word]) => word.test(name.toLowerCase()))?.[1] ?? 'tee';
