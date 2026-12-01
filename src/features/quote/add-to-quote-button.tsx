'use client';

import { useState } from 'react';
import { Check, Plus } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { useQuoteStore } from './quote-store';

/**
 * One click adds the product to the quote list (size and color are chosen later, "Need sizing
 * help" is the default — benchmark: quote in ≤ 3 clicks). Confirms through a live region.
 */
export function AddToQuoteButton({
  slug,
  name,
  size = 'md',
  className,
}: {
  slug: string;
  name: string;
  size?: 'md' | 'lg';
  className?: string;
}) {
  const t = useTranslations('Quote');
  const add = useQuoteStore((s) => s.add);
  const [added, setAdded] = useState(false);

  return (
    <div className={className}>
      <Button
        size={size}
        icon={
          added ? (
            <Check aria-hidden="true" className="size-4" />
          ) : (
            <Plus aria-hidden="true" className="size-4" />
          )
        }
        onClick={() => {
          add({ kind: 'product', slug, name, quantity: 1 });
          setAdded(true);
        }}
      >
        {t('add')}
      </Button>
      <p role="status" aria-live="polite" className="text-ink-300 mt-2 min-h-5 text-sm">
        {added ? t('added') : ''}
      </p>
    </div>
  );
}
