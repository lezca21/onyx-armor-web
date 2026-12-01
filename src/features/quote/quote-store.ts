'use client';

import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import {
  addItem,
  removeItem,
  sanitizeStoredItems,
  setQuantity,
  totalUnits,
  updateProductOptions,
  type QuoteItem,
} from '@/domain/quote';

interface QuoteState {
  items: QuoteItem[];
  add: (item: QuoteItem) => void;
  setQuantity: (key: string, quantity: number) => void;
  updateOptions: (key: string, options: { size?: string; color?: string }) => void;
  remove: (key: string) => void;
  clear: () => void;
}

export const QUOTE_STORAGE_KEY = 'onyx-quote-list';
const VERSION = 1;

/**
 * The quote list survives reloads and leaving the site (benchmark requirement). It stores
 * products and quantities only — never personal data from the form. The store is a thin
 * adapter over the pure functions in domain/quote.ts.
 */
export const useQuoteStore = create<QuoteState>()(
  persist(
    (set) => ({
      items: [],
      add: (item) => set((s) => ({ items: addItem(s.items, item) })),
      setQuantity: (key, quantity) => set((s) => ({ items: setQuantity(s.items, key, quantity) })),
      updateOptions: (key, options) =>
        set((s) => ({ items: updateProductOptions(s.items, key, options) })),
      remove: (key) => set((s) => ({ items: removeItem(s.items, key) })),
      clear: () => set({ items: [] }),
    }),
    {
      name: QUOTE_STORAGE_KEY,
      version: VERSION,
      storage: createJSONStorage(() => localStorage),
      // Hydrated on mount by QuoteStoreHydrator, so server and first client render match.
      skipHydration: true,
      partialize: (s) => ({ items: s.items }),
      migrate: (persisted) => ({
        items: sanitizeStoredItems((persisted as { items?: unknown } | null)?.items),
      }),
      merge: (persisted, current) => ({
        ...current,
        items: sanitizeStoredItems((persisted as { items?: unknown } | null)?.items),
      }),
    },
  ),
);

/** Units in the list, for the header counter. */
export const selectTotalUnits = (s: QuoteState) => totalUnits(s.items);
