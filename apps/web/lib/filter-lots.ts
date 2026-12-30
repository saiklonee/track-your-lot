import { piecesShort, type Lot } from '@track-your-lot/shared';

export const tabs = ['All lots', 'Short', 'Nothing short'] as const;
export type Tab = (typeof tabs)[number];

export interface LotFilter {
  /** Empty means all buyers. */
  buyer: string;
  tab: Tab;
  search: string;
}

/** Keeps the lots that match the buyer, the tab and the search text together. */
export function filterLots(lots: Lot[], { buyer, tab, search }: LotFilter) {
  const text = search.trim().toLowerCase();

  return lots.filter((lot) => {
    const isShort = piecesShort(lot) > 0;
    const searchable = `lot ${lot.lotNumber} ${lot.garment} ${lot.buyer}`;
    return (
      (!buyer || lot.buyer === buyer) &&
      (tab === 'All lots' || isShort === (tab === 'Short')) &&
      searchable.toLowerCase().includes(text)
    );
  });
}
