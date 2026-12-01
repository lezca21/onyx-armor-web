'use client';

import { useEffect } from 'react';
import { useQuoteStore } from './quote-store';

/** Restores the saved quote list after the first render (avoids hydration mismatches). */
export function QuoteStoreHydrator() {
  useEffect(() => {
    void useQuoteStore.persist.rehydrate();
  }, []);
  return null;
}
