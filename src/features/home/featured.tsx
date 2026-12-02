import { getTranslations } from 'next-intl/server';
import { Container } from '@/components/ui/layout';
import { ProductCard } from '@/components/ui/product-card';
import type { Locale } from '@/domain/localized';
import { toSummary, type Product } from '@/domain/product';
import { AddToQuoteButton } from '@/features/quote/add-to-quote-button';
import { Link } from '@/i18n/navigation';
import { productImageTransitionName } from '@/lib/motion/page-transition';

/**
 * 06 · Featured models: one per profession, each with "Add to quote" so a buyer can start a
 * quote from the home page in one click (benchmark).
 */
export async function Featured({ products, locale }: { products: Product[]; locale: Locale }) {
  const [t, tc] = await Promise.all([getTranslations('Featured'), getTranslations('Catalog')]);

  return (
    <section
      aria-labelledby="featured-title"
      className="deferred-section bg-ink-950 text-ink-50 py-20 sm:py-32"
    >
      <Container className="space-y-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 id="featured-title" className="display text-5xl sm:text-6xl">
            {t('title')}
          </h2>
          <p className="eyebrow text-ink-300 font-mono">{t('index')}</p>
        </div>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => (
            <li key={product.slug} data-reveal>
              <ProductCard
                className="h-full"
                product={toSummary(product)}
                locale={locale}
                eyebrow={product.kind === 'panel' ? tc('panel') : tc('carrier')}
                link={(children, className) => (
                  <Link href={`/products/${product.slug}/`} className={className}>
                    {children}
                  </Link>
                )}
                imageTransitionName={productImageTransitionName(product.slug)}
                action={<AddToQuoteButton slug={product.slug} name={product.name} />}
              />
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
