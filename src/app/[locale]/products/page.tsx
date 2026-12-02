import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { categoriesOf, categoryCounts, type CatalogCategory } from '@/domain/catalog-filter';
import { pick, type Locale } from '@/domain/localized';
import { isVerified, nijLabel } from '@/domain/nij';
import type { Product } from '@/domain/product';
import { acceptedPanelClaims, distinctLevels } from '@/domain/protection';
import { CatalogBrowser, type CatalogItem } from '@/features/catalog/catalog-browser';
import { getServices } from '@/infrastructure/container';
import { PageTransition } from '@/lib/motion/page-transition';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'AllProducts' });
  return { title: `${t('eyebrow')} — Onyx Armor` };
}

/** Verified NIJ labels of a product: its own claim, or the levels of the panels a carrier accepts. */
function levelLabels(
  product: Product,
  all: readonly Product[],
  accepts: (levels: string) => string,
): string[] {
  if (product.kind === 'panel') return isVerified(product.nij) ? [nijLabel(product.nij)] : [];
  const levels = distinctLevels(acceptedPanelClaims(product, all), '0101.06');
  return levels.length ? [accepts(levels.join(' · '))] : [];
}

/**
 * Products (F15): every published product on one page (carriers of every profession and the
 * NIJ-listed panels), filterable by category, each linking to its product page. The profession
 * pages stay; this page just stops forcing a choice first.
 */
export default async function ProductsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  setRequestLocale(raw);
  const locale = raw as Locale;
  const t = await getTranslations('AllProducts');
  const tp = await getTranslations('Professions');
  const tc = await getTranslations('Catalog');
  const { catalog } = getServices();
  const products = await catalog.listProducts();
  const professions = await catalog.listProfessions();

  const label = (c: CatalogCategory) => (c === 'panels' ? t('panels') : tp(c));
  // Carriers first, then panels: the way agencies shop.
  const ordered = [...products].sort(
    (a, b) => Number(a.kind === 'panel') - Number(b.kind === 'panel'),
  );
  const items: CatalogItem[] = ordered.map((product, i) => {
    const categories = categoriesOf(product);
    const photo = product.images[0];
    return {
      slug: product.slug,
      name: product.name,
      index: String(i + 1).padStart(2, '0'),
      kind: product.kind === 'panel' ? tc('panel') : tc('carrier'),
      categories,
      categoryLabels: categories.map(label),
      summary: pick(product.summary, locale),
      levels: levelLabels(product, products, (levels) => t('accepts', { levels })),
      ...(photo ? { image: { src: photo.src, alt: pick(photo.alt, locale) } } : {}),
    };
  });
  const order: CatalogCategory[] = [...professions, 'panels'];
  const filters = categoryCounts(items, order).map((f) => ({ ...f, label: label(f.category) }));
  const shown = Array.from({ length: items.length + 1 }, (_, n) => t('shown', { count: n }));

  return (
    <PageTransition>
      <main id="main" tabIndex={-1} className="relative overflow-x-clip">
        <span
          aria-hidden="true"
          className="bg-impact pointer-events-none absolute -top-16 right-[4%] h-[26rem] w-2.5 rotate-[28deg]"
        />
        <header className="relative mx-auto grid max-w-[1600px] gap-10 px-5 pt-32 pb-14 sm:px-8 lg:grid-cols-12 lg:px-12 lg:pt-44">
          <div className="space-y-6 lg:col-span-8">
            <p className="eyebrow text-ink-300">{t('eyebrow')}</p>
            <h1 className="display text-7xl text-balance sm:text-9xl xl:text-[10rem]">
              {t('title')}
            </h1>
          </div>
          <div className="flex flex-col justify-end gap-4 lg:col-span-4">
            <p
              aria-hidden="true"
              className="display text-ink-500 hidden text-8xl leading-none lg:block"
            >
              {String(items.length).padStart(2, '0')}
            </p>
            <p className="text-ink-200 max-w-sm text-lg">{t('lead')}</p>
          </div>
        </header>
        <CatalogBrowser
          items={items}
          filters={filters}
          labels={{ filter: t('filter'), all: t('all'), view: t('view'), shown }}
        />
      </main>
    </PageTransition>
  );
}
