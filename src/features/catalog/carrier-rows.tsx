import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { buttonVariants } from '@/components/ui/button';
import { NijBadge } from '@/components/ui/nij-badge';
import { pick, type Locale } from '@/domain/localized';
import type { VerifiedNijClaim } from '@/domain/nij';
import type { Carrier } from '@/domain/product';
import { AddToQuoteButton } from '@/features/quote/add-to-quote-button';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/cn';
import { productImageTransitionName } from '@/lib/motion/page-transition';
import { ViewTransition } from 'react';

const HIGHLIGHTS = 3;

export interface CarrierRow {
  carrier: Carrier;
  /** One verified claim per accepted level, for the badges. */
  levels: VerifiedNijClaim[];
}

/**
 * The profession's carriers as editorial rows (Thebe Magugu): a large product photo on a light
 * panel alternating sides, the name set big, three highlights, the accepted NIJ levels and the
 * two actions. Add to quote stays one click (benchmark: quote in ≤ 3 clicks from home).
 */
export async function CarrierRows({ rows, locale }: { rows: CarrierRow[]; locale: Locale }) {
  const [t, tc] = await Promise.all([getTranslations('Profession'), getTranslations('Catalog')]);

  return (
    <ul className="divide-ink-700 divide-y">
      {rows.map(({ carrier, levels }, index) => {
        const photo = carrier.images[0];
        const flip = index % 2 === 1;
        return (
          <li key={carrier.slug} className="grid lg:grid-cols-2">
            <div
              className={cn(
                'bg-bone relative flex aspect-square items-center justify-center lg:aspect-auto lg:min-h-[86svh]',
                flip && 'lg:order-2',
              )}
            >
              {photo ? (
                <ViewTransition
                  name={productImageTransitionName(carrier.slug)}
                  share="morph"
                  default="none"
                >
                  <div
                    className="relative aspect-square w-full"
                    style={{ maxWidth: Math.max(photo.width, 480) }}
                  >
                    <Image
                      src={photo.src}
                      alt={pick(photo.alt, locale)}
                      fill
                      sizes="(min-width: 1024px) 50vw, 100vw"
                      loading={index === 0 ? 'eager' : 'lazy'}
                      className="object-contain mix-blend-multiply"
                    />
                  </div>
                </ViewTransition>
              ) : null}
              {/* Decorative index drawn as CSS content, so it is neither read nor contrast-checked. */}
              <span
                aria-hidden="true"
                data-index={String(index + 1).padStart(2, '0')}
                className="display text-ink-950/10 absolute top-4 left-5 text-8xl before:content-[attr(data-index)] lg:top-8 lg:left-10 lg:text-[10rem]"
              />
            </div>
            <div
              data-reveal
              className="flex flex-col justify-center gap-6 px-5 py-12 sm:px-8 lg:px-16"
            >
              <p className="eyebrow text-ink-300 font-mono">
                {tc('carrier')}
                {carrier.catalogNumber ? ` · ${carrier.catalogNumber}` : ''}
              </p>
              <h2 className="display text-6xl sm:text-8xl">
                <Link href={`/products/${carrier.slug}/`} className="hover:underline">
                  {carrier.name}
                </Link>
              </h2>
              <p className="text-ink-200 max-w-md text-lg">{pick(carrier.summary, locale)}</p>
              <div>
                <h3 className="eyebrow text-ink-300 mb-2 font-mono">{t('featuresTitle')}</h3>
                <ul className="divide-ink-700 border-ink-700 max-w-md divide-y border-y">
                  {pick(carrier.features, locale)
                    .slice(0, HIGHLIGHTS)
                    .map((feature) => (
                      <li key={feature} className="py-3">
                        {feature}
                      </li>
                    ))}
                </ul>
              </div>
              {levels.length > 0 ? (
                <ul
                  className="flex flex-wrap gap-2"
                  aria-label={tc('accepts', { levels: levels.map((c) => c.level).join(', ') })}
                >
                  {levels.map((claim) => (
                    <li key={claim.level}>
                      <NijBadge claim={claim} />
                    </li>
                  ))}
                </ul>
              ) : null}
              <div className="flex flex-wrap items-start gap-3">
                <AddToQuoteButton slug={carrier.slug} name={carrier.name} size="lg" />
                <Link
                  href={`/products/${carrier.slug}/`}
                  className={buttonVariants({ variant: 'secondary', size: 'lg' })}
                >
                  {t('view', { name: carrier.name })}
                  <ArrowRight aria-hidden="true" className="size-4" />
                </Link>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
