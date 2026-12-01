import { render, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { QUOTE_STORAGE_KEY, useQuoteStore } from './quote-store';
import { QuoteStoreHydrator } from './quote-store-hydrator';

describe('QuoteStoreHydrator', () => {
  it('restores the saved list after mounting', async () => {
    const item = { kind: 'product', slug: 'eagle', name: 'Eagle', quantity: 4 };
    // setState persists, so reset the store before seeding storage.
    useQuoteStore.setState({ items: [] });
    localStorage.setItem(
      QUOTE_STORAGE_KEY,
      JSON.stringify({ state: { items: [item] }, version: 1 }),
    );
    render(<QuoteStoreHydrator />);
    await waitFor(() => expect(useQuoteStore.getState().items).toEqual([item]));
  });
});
