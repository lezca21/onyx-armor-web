import { describe, expect, it } from 'vitest';
import {
  MAX_QUANTITY,
  addItem,
  lineKey,
  removeItem,
  sanitizeStoredItems,
  setQuantity,
  totalUnits,
  updateProductOptions,
  type QuoteItem,
} from './quote';

const apollo: QuoteItem = { kind: 'product', slug: 'apollo', name: 'Apollo', quantity: 2 };
const apolloL: QuoteItem = { ...apollo, size: 'L', color: 'Black' };
const configured: QuoteItem = {
  kind: 'configuredCarrier',
  configId: 'abc123',
  name: 'Patrol (custom)',
  summary: ['Navy', 'Metal zipper'],
  shareUrl: 'https://example.com/configurator/#abc123',
  quantity: 1,
};

describe('quote list rules', () => {
  it('keys lines by product, size and color, or by configuration', () => {
    expect(lineKey(apollo)).toBe('product:apollo::');
    expect(lineKey(apolloL)).toBe('product:apollo:L:Black');
    expect(lineKey(configured)).toBe('config:abc123');
  });

  it('merges identical lines and keeps different options apart', () => {
    let items = addItem([], apollo);
    items = addItem(items, { ...apollo, quantity: 3 });
    items = addItem(items, apolloL);
    expect(items.map((i) => i.quantity)).toEqual([5, 2]);
  });

  it('clamps quantities between 1 and the maximum', () => {
    const items = addItem([], { ...apollo, quantity: 5000 });
    expect(items[0]?.quantity).toBe(MAX_QUANTITY);
    expect(setQuantity(items, lineKey(apollo), 0)[0]?.quantity).toBe(1);
    expect(setQuantity(items, lineKey(apollo), 3.6)[0]?.quantity).toBe(4);
    expect(addItem(items, { ...apollo, quantity: 1 })[0]?.quantity).toBe(MAX_QUANTITY);
  });

  it('changes product options, merging into an identical line', () => {
    const items = [apollo, apolloL];
    const merged = updateProductOptions(items, lineKey(apollo), { size: 'L', color: 'Black' });
    expect(merged).toEqual([{ ...apolloL, quantity: 4 }]);
    const colorOnly = updateProductOptions([apolloL], lineKey(apolloL), { color: 'Navy' });
    expect(colorOnly).toEqual([{ ...apollo, color: 'Navy' }]);
    const sizeOnly = updateProductOptions([apolloL], lineKey(apolloL), { size: 'XL' });
    expect(sizeOnly).toEqual([{ ...apollo, size: 'XL' }]);
    const cleared = updateProductOptions([apolloL], lineKey(apolloL), {});
    expect(cleared).toEqual([{ ...apollo, quantity: 2 }]);
  });

  it('ignores option updates for unknown or configured lines', () => {
    expect(updateProductOptions([configured], lineKey(configured), { size: 'L' })).toEqual([
      configured,
    ]);
    expect(updateProductOptions([apollo], 'missing', { size: 'L' })).toEqual([apollo]);
  });

  it('only touches the matching line when several exist', () => {
    const items = [apollo, configured];
    expect(addItem(items, { ...configured, quantity: 2 }).map((i) => i.quantity)).toEqual([2, 3]);
    expect(setQuantity(items, lineKey(configured), 7).map((i) => i.quantity)).toEqual([2, 7]);
  });

  it('removes lines and totals units', () => {
    const items = [apollo, configured];
    expect(removeItem(items, lineKey(apollo))).toEqual([configured]);
    expect(totalUnits(items)).toBe(3);
  });

  it('drops invalid stored data line by line', () => {
    expect(sanitizeStoredItems('nope')).toEqual([]);
    expect(
      sanitizeStoredItems([apollo, { kind: 'product', slug: '', quantity: 1 }, { foo: 1 }]),
    ).toEqual([apollo]);
  });
});
