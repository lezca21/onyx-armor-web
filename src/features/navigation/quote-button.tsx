'use client';

import { useTranslations } from 'next-intl';
import { ButtonArrow, buttonVariants } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/cn';
import { selectTotalUnits, useQuoteStore } from '@/features/quote/quote-store';

/**
 * The only red element of the header: "Request a quote ↗". A small count appears once the quote
 * list has items; the count is always announced as part of the link name.
 */
export function QuoteButton({ className }: { className?: string }) {
  const t = useTranslations('Nav');
  const count = useQuoteStore(selectTotalUnits);
  return (
    <Link href="/quote/" className={cn(buttonVariants({ variant: 'primary' }), className)}>
      {t('quote')}
      {count > 0 ? (
        <span
          className="bg-ink-50 text-ink-950 grid min-w-5 place-items-center rounded-sm px-1 font-sans text-xs font-bold tabular-nums"
          aria-hidden="true"
        >
          {count}
        </span>
      ) : null}
      <ButtonArrow />
      <span className="sr-only">{`, ${t('quoteItems', { count })}`}</span>
    </Link>
  );
}
