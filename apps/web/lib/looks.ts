import type { IconName } from '../components/icon';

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

/** The folder colour in the sidebar, and the logo in the lot panel. */
export const buyerLooks: Record<
  string,
  { folder: string; logo: string; icon: IconName }
> = {
  'Harbor Basics': { folder: '#d99a3a', logo: '#c27a1e', icon: 'anchor' },
  'Nila Kids': { folder: '#d8648c', logo: '#c04c78', icon: 'moonStar' },
  'Oak and Thread': { folder: '#4f86d9', logo: '#2f6fc4', icon: 'tree' },
  'Sutra Home': { folder: '#8f7be0', logo: '#7560cf', icon: 'house' },
  'Northwind Wool': { folder: '#4fa3a0', logo: '#2f8481', icon: 'wind' },
  'Pebble Junior': { folder: '#c8a23c', logo: '#94751a', icon: 'toyBrick' },
  'Tarn Outdoor': { folder: '#6f93d6', logo: '#4a6db0', icon: 'mountain' },
};

const factoryTiles = [
  'linear-gradient(#c97a1c, #a35a10)',
  'linear-gradient(#5a6fd0, #3f51a8)',
];

export const factoryTile = (factoryId: number) =>
  factoryTiles[(factoryId - 1) % factoryTiles.length];
