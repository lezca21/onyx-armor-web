import Image from 'next/image';
import { ViewTransition, type ReactNode } from 'react';
import type { ProductSummary } from '@/domain/product';
import type { Locale } from '@/domain/localized';
import { pick } from '@/domain/localized';
import { cn } from '@/lib/cn';

/**
 * Product card. Depends on the minimal ProductSummary (interface segregation); links and
 * actions are passed in as slots so the card knows nothing about routing or the quote list.
 */
export function ProductCard({
  product,
  locale,
  eyebrow,
  badge,
  link,
  action,
  imagePriority = false,
  imageTransitionName,
  className,
}: {
  product: ProductSummary;
  locale: Locale;
  eyebrow?: string;
  badge?: ReactNode;
  /** The product link, rendered as the card title (the whole card becomes clickable). */
  link: (children: ReactNode, className: string) => ReactNode;
  action?: ReactNode;
  /** Load the photo eagerly with high priority (first row of a grid: likely the LCP). */
  imagePriority?: boolean;
  /** Shared-element name so the photo morphs into the product page (View Transitions). */
  imageTransitionName?: string;
  className?: string;
}) {
  const image = product.image;
  return (
    <article
      className={cn(
        'group rounded-card bg-bone text-ink-950 relative flex flex-col gap-3 p-4',
        className,
      )}
    >
      <ViewTransition name={imageTransitionName} share="morph" default="none">
        <div className="relative aspect-square overflow-hidden">
          {image ? (
            <Image
              src={image.src}
              alt={pick(image.alt, locale)}
              fill
              loading={imagePriority ? 'eager' : 'lazy'}
              fetchPriority={imagePriority ? 'high' : undefined}
              sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
              className="object-contain mix-blend-multiply transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none"
            />
          ) : null}
        </div>
      </ViewTransition>
      {eyebrow ? <p className="eyebrow text-ink-600">{eyebrow}</p> : null}
      <h3 className="display text-3xl">
        {link(
          product.name,
          "after:absolute after:inset-0 after:content-[''] focus-visible:outline-none",
        )}
      </h3>
      {badge ? <div className="relative z-10">{badge}</div> : null}
      <p className="text-sm">{pick(product.summary, locale)}</p>
      {action ? <div className="relative z-10 mt-auto pt-2">{action}</div> : null}
    </article>
  );
}
