/** The cloth patterns, drawn with CSS. The names come from the database. */
export const cloth: Record<string, string> = {
  denim: 'repeating-linear-gradient(120deg, #2f4a7d 0 2px, #45659f 2px 4px)',
  stripe: 'repeating-linear-gradient(90deg, #f4f1ea 0 6px, #b8443a 6px 10px)',
  check:
    'repeating-linear-gradient(90deg, rgb(20 92 78 / .6) 0 6px, transparent 6px 12px), repeating-linear-gradient(0deg, rgb(20 92 78 / .6) 0 6px, transparent 6px 12px), #e6efe9',
  mustard: 'repeating-linear-gradient(0deg, #cf942a 0 2px, #e0ac46 2px 4px)',
  dots: 'radial-gradient(circle at 5px 5px, #ffffff 1.8px, transparent 2.3px) 0 0 / 10px 10px, #c9567c',
  navy: 'repeating-linear-gradient(60deg, #26325c 0 2px, #354478 2px 4px)',
  linen:
    'repeating-linear-gradient(90deg, rgb(120 104 72 / .25) 0 1px, transparent 1px 4px), repeating-linear-gradient(0deg, rgb(120 104 72 / .25) 0 1px, transparent 1px 4px), #d9cfb8',
  pin: 'repeating-linear-gradient(90deg, #6d97c2 0 1.5px, #edf3f9 1.5px 6px)',
};

/** A logo: one solid shape on a square. BG and FG stand for its two colours. */
export interface Brand {
  background: string;
  color: string;
  shape: string;
}

const cut = (path: string, width = 1.7) =>
  `<path d="${path}" fill="none" stroke="BG" stroke-width="${width}" stroke-linecap="round" />`;

/** The logos of the buyers. All are made up, like the buyers. */
export const buyerBrands: Record<string, Brand> = {
  // The sun over the sea.
  'Harbor Basics': {
    background: '#c27a1e',
    color: '#fff',
    shape: `<circle cx="12" cy="12" r="9.5" />${cut('M1 12.2q2.75-2.4 5.5 0t5.5 0 5.5 0 5.5 0M1 16.6q2.75-2.4 5.5 0t5.5 0 5.5 0 5.5 0')}`,
  },
  // Nila means moon.
  'Nila Kids': {
    background: '#c04c78',
    color: '#fff',
    shape:
      '<path d="M12.6 2.6a9.6 9.6 0 1 0 8.7 13.2A8.4 8.4 0 0 1 12.6 2.6z" /><path d="M18 3l1.2 3 3 1.2-3 1.2-1.2 3-1.2-3-3-1.2 3-1.2z" />',
  },
  // A leaf with a stitched vein.
  'Oak and Thread': {
    background: '#2f6fc4',
    color: '#fff',
    shape:
      '<path d="M3.4 20.6C1.8 9.4 9 2.4 21.4 2.6 21.6 15 14.6 22.2 3.4 20.6z" /><path d="M4.6 19.4L17.6 6.4" fill="none" stroke="BG" stroke-width="1.8" stroke-linecap="round" stroke-dasharray="3 2.9" />',
  },
  // A house with an arched door.
  'Sutra Home': {
    background: '#7560cf',
    color: '#fff',
    shape:
      '<path d="M12 2.4L2.4 10.6V21.4H21.6V10.6z" /><path d="M8.2 21.6V16a3.8 3.8 0 0 1 7.6 0v5.6z" fill="BG" />',
  },
  // A ball of wool.
  'Northwind Wool': {
    background: '#2f8481',
    color: '#fff',
    shape: `<circle cx="12" cy="12" r="9.5" />${cut('M3 9.5C9 7 15 9 20 15.5M2.6 14C8 12 12.5 14 16 20.5M8 3.4C14 4.4 19 7.6 21.6 12')}`,
  },
  // Three stones.
  'Pebble Junior': {
    background: '#94751a',
    color: '#fff',
    shape:
      '<ellipse cx="12" cy="18.3" rx="9.4" ry="3.7" /><ellipse cx="12.8" cy="11.2" rx="6.6" ry="3" /><ellipse cx="11.6" cy="5.2" rx="4.2" ry="2.5" />',
  },
  // A mountain in a lake.
  'Tarn Outdoor': {
    background: '#4a6db0',
    color: '#fff',
    shape: `<path d="M9.4 3L1.6 17H22.4L16.4 8.4 13.8 11.2z" /><path d="M4 19h16v2.4H4z" />${cut('M5.4 14.2l3-2 2.2 2 2.4-2', 1.5)}`,
  },
};

const petals = [0, 45, 90, 135, 180, 225, 270, 315]
  .map(
    (turn) =>
      `<ellipse cx="12" cy="6" rx="3.1" ry="4.6" transform="rotate(${turn} 12 12)" />`,
  )
  .join('');

/** The logos of the two sample factories, by id: their names can change. */
const factoryBrands: Brand[] = [
  {
    background: '#14306b',
    color: '#ffc93c',
    shape: `${petals}<circle cx="12" cy="12" r="3.5" fill="BG" /><circle cx="12" cy="12" r="1.7" />`,
  },
  {
    background: '#b52a47',
    color: '#fff',
    shape: `<path d="M13 1.8L21 9.4 10.4 18.6 5 7.2z" />${cut('M13 1.8L10.4 18.6M5 7.2L21 9.4', 1.4)}<path d="M10.4 18.6q-4 .2-3.4 2.2t-4 1.2" fill="none" stroke="FG" stroke-width="1.5" stroke-linecap="round" />`,
  },
];

export const factoryBrand = (factoryId: number) =>
  factoryBrands[(factoryId - 1) % factoryBrands.length]!;

/** The shape in its real colours, as SVG text. The 3D view paints it on the carts. */
export const drawBrand = ({ shape, background, color }: Brand) =>
  `<g fill="${color}">${shape.replaceAll('BG', background).replaceAll('FG', color)}</g>`;
