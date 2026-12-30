import { countTotals, type Lot } from '@track-your-lot/shared';
import { expect, test } from 'vitest';
import { filterLots, type LotFilter } from '../lib/filter-lots';

const lot = (
  lotNumber: string,
  garment: string,
  buyer: string,
  short: number,
): Lot => ({
  id: Number(lotNumber),
  lotNumber,
  garment,
  buyer,
  fabric: 'denim',
  startPieces: 500,
  currentStage: 'washing',
  currentPieces: 500 - short,
});

const lots = [
  lot('101', 'Denim shirt', 'Oak and Thread', 20),
  lot('099', 'Pinstripe shirt', 'Harbor Basics', 0),
  lot('096', 'Mustard tee', 'Harbor Basics', 8),
];
const everything: LotFilter = { buyer: '', tab: 'All lots', search: '' };
const numbers = (filter: Partial<LotFilter>) =>
  filterLots(lots, { ...everything, ...filter }).map((l) => l.lotNumber);

test.each<[string, Partial<LotFilter>, string[]]>([
  ['no filter', {}, ['101', '099', '096']],
  ['a buyer', { buyer: 'Harbor Basics' }, ['099', '096']],
  ['the tab Short', { tab: 'Short' }, ['101', '096']],
  ['the tab Nothing short', { tab: 'Nothing short' }, ['099']],
  ['a lot number', { search: '101' }, ['101']],
  ['"lot 099", as it is on the card', { search: ' Lot 099 ' }, ['099']],
  ['a garment, in any case', { search: 'SHIRT' }, ['101', '099']],
  ['a buyer in the search', { search: 'oak' }, ['101']],
  [
    'everything together',
    { buyer: 'Harbor Basics', tab: 'Short', search: 'tee' },
    ['096'],
  ],
  ['something that is not there', { search: 'zzz' }, []],
])('%s', (_name, filter, expected) => {
  expect(numbers(filter)).toEqual(expected);
});

test('the totals count only the lots that are showing', () => {
  const showing = filterLots(lots, { ...everything, buyer: 'Harbor Basics' });
  expect(countTotals(showing)).toEqual({
    lots: 2,
    inProduction: 2,
    dispatched: 0,
    piecesShort: 8,
  });
});
