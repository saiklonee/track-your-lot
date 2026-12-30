import type { IconName } from './icon-shapes';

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

/** The logo of every buyer: an icon on its own colour. */
export const buyerLooks: Record<string, { logo: string; icon: IconName }> = {
  'Harbor Basics': { logo: '#c27a1e', icon: 'anchor' },
  'Nila Kids': { logo: '#c04c78', icon: 'moonStar' },
  'Oak and Thread': { logo: '#2f6fc4', icon: 'tree' },
  'Sutra Home': { logo: '#7560cf', icon: 'house' },
  'Northwind Wool': { logo: '#2f8481', icon: 'wind' },
  'Pebble Junior': { logo: '#94751a', icon: 'toyBrick' },
  'Tarn Outdoor': { logo: '#4a6db0', icon: 'mountain' },
};

const factoryTiles = [
  'linear-gradient(#c97a1c, #a35a10)',
  'linear-gradient(#5a6fd0, #3f51a8)',
];

export const factoryTile = (factoryId: number) =>
  factoryTiles[(factoryId - 1) % factoryTiles.length];
