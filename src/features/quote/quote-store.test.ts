import { beforeEach, describe, expect, it } from 'vitest';
import { QUOTE_STORAGE_KEY, selectTotalUnits, useQuoteStore } from './quote-store';

const apollo = { kind: 'product', slug: 'apollo', name: 'Apollo', quantity: 1 } as const;

describe('quote store', () => {
  beforeEach(() => {
    localStorage.clear();
    useQuoteStore.setState({ items: [] });
  });

  it('adds, edits, removes and counts lines', () => {
    const s = useQuoteStore.getState();
    s.add(apollo);
    s.add({ ...apollo, quantity: 2 });
    expect(selectTotalUnits(useQuoteStore.getState())).toBe(3);
    useQuoteStore.getState().updateOptions('product:apollo::', { size: 'M' });
    useQuoteStore.getState().setQuantity('product:apollo:M:', 10);
    expect(useQuoteStore.getState().items).toEqual([{ ...apollo, size: 'M', quantity: 10 }]);
    useQuoteStore.getState().remove('product:apollo:M:');
    expect(useQuoteStore.getState().items).toEqual([]);
  });

  it('persists products and quantities only', () => {
    useQuoteStore.getState().add(apollo);
    const saved = JSON.parse(localStorage.getItem(QUOTE_STORAGE_KEY) ?? '{}');
    expect(saved.state).toEqual({ items: [apollo] });
    expect(saved.version).toBe(1);
  });

  it('rehydrates valid lines and drops tampered ones', async () => {
    localStorage.setItem(
      QUOTE_STORAGE_KEY,
      JSON.stringify({ state: { items: [apollo, { kind: 'product' }] }, version: 1 }),
    );
    await useQuoteStore.persist.rehydrate();
    expect(useQuoteStore.getState().items).toEqual([apollo]);
  });

  it('clears the list', () => {
    useQuoteStore.getState().add(apollo);
    useQuoteStore.getState().clear();
    expect(useQuoteStore.getState().items).toEqual([]);
  });
});
