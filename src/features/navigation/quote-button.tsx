'use client';

import { ClipboardList } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { ButtonArrow, buttonVariants } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/cn';
import { selectTotalUnits, useQuoteStore } from '@/features/quote/quote-store';

/**
 * "Request a quote" with the live item count (used in the menu). The count is always announced as
 * part of the link name.
 */
export function QuoteButton({ className }: { className?: string }) {
  const t = useTranslations('Nav');
  const count = useQuoteStore(selectTotalUnits);
  return (
    <Link href="/quote/" className={cn(buttonVariants({ variant: 'primary' }), className)}>
      {t('quote')}
      {count > 0 ? (
        <span
          className="bg-ink-50 text-ink-950 grid min-w-5 place-items-center rounded-sm px-1 font-sans text-xs font-semibold tabular-nums"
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

/** Header icon for the quote list, with a small count once it has items. */
export function QuoteListLink() {
  const t = useTranslations('Nav');
  const count = useQuoteStore(selectTotalUnits);
  return (
    <Link
      href="/quote/"
      aria-label={t('quoteListCount', { count })}
      className="hover:bg-ink-50/10 relative grid size-11 place-items-center rounded-sm transition-colors"
    >
      <ClipboardList aria-hidden="true" className="size-5" />
      {count > 0 ? (
        <span
          aria-hidden="true"
          className="bg-impact absolute top-1 right-0.5 grid min-w-4.5 place-items-center rounded-full px-1 text-[0.65rem] leading-4.5 font-semibold tabular-nums"
        >
          {count}
        </span>
      ) : null}
    </Link>
  );
}
