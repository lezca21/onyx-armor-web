'use client';

import { useTranslations } from 'next-intl';
import { buttonVariants } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/cn';
import { selectTotalUnits, useQuoteStore } from '@/features/quote/quote-store';

/**
 * The only red element of the header: "Request a quote" with the live item count.
 * The count is announced as part of the link name.
 */
export function QuoteButton({ className }: { className?: string }) {
  const t = useTranslations('Nav');
  const count = useQuoteStore(selectTotalUnits);
  return (
    // prefetch is re-enabled when the quote page ships (T3.6).
    <Link
      href="/quote/"
      prefetch={false}
      className={cn(buttonVariants({ variant: 'primary' }), className)}
    >
      {t('quote')}
      <span
        className="bg-ink-50 text-ink-950 grid min-w-6 place-items-center rounded-full px-1.5 text-xs font-bold tabular-nums"
        aria-hidden="true"
      >
        {count}
      </span>
      <span className="sr-only">{`, ${t('quoteItems', { count })}`}</span>
    </Link>
  );
}
