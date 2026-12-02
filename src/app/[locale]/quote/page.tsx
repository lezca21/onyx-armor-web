import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { CARRIER_SIZES } from '@/content/sizes';
import { pick, type Locale } from '@/domain/localized';
import { QuoteView, type QuoteCatalogEntry } from '@/features/quote/quote-view';
import { getServices } from '@/infrastructure/container';
import { PageTransition } from '@/lib/motion/page-transition';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Quote' });
  return { title: `${t('title')} — Onyx Armor` };
}

/** Quote page (F6): the list and the demo request; catalog details resolved here, once. */
export default async function QuotePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  setRequestLocale(raw);
  const locale = raw as Locale;
  const [t, products] = await Promise.all([
    getTranslations('Quote'),
    getServices().catalog.listProducts(),
  ]);

  const catalog: Record<string, QuoteCatalogEntry> = Object.fromEntries(
    products.map((p) => {
      const photo = p.images[0];
      return [
        p.slug,
        {
          href: `/products/${p.slug}/`,
          image: photo ? { src: photo.src, alt: pick(photo.alt, locale) } : undefined,
          sizes: p.kind === 'panel' ? p.sizes : [...CARRIER_SIZES],
          colors: p.colors,
        },
      ];
    }),
  );

  return (
    <PageTransition>
      <main id="main" tabIndex={-1} className="px-5 pt-28 pb-24 sm:px-8 lg:px-12 lg:pt-36">
        <div className="mb-14 max-w-4xl space-y-5">
          <p className="eyebrow text-ink-300 font-mono">{t('eyebrow')}</p>
          {/* Two lines reserved on phones: where the fallback font is wider the title wraps until the
              brand font loads, and the reserved height keeps the page from jumping (CLS). */}
          <h1 className="display min-h-[2lh] text-6xl sm:min-h-0 sm:text-8xl lg:text-[9rem]">
            {t('title')}
          </h1>
          <p className="text-ink-200 max-w-2xl text-lg">{t('lead')}</p>
        </div>
        <QuoteView catalog={catalog} />
      </main>
    </PageTransition>
  );
}
