import { ViewTransition } from 'react';
import { PageTransition, productImageTransitionName } from '@/lib/motion/page-transition';
import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { FileDown } from 'lucide-react';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Breadcrumbs } from '@/components/ui/breadcrumbs';
import { Container, Eyebrow, Heading, Section, Text } from '@/components/ui/layout';
import { NijBadge } from '@/components/ui/nij-badge';
import { SpecTable, type SpecRow } from '@/components/ui/spec-table';
import { pick, type Locale } from '@/domain/localized';
import { isVerified } from '@/domain/nij';
import type { Product } from '@/domain/product';
import { acceptedPanelClaims, distinctLevels } from '@/domain/protection';
import { AddToQuoteButton } from '@/features/quote/add-to-quote-button';
import { Link } from '@/i18n/navigation';
import { PUBLISHED_LOCALES } from '@/i18n/routing';
import { getServices } from '@/infrastructure/container';

export const dynamicParams = false;

export async function generateStaticParams() {
  const products = await getServices().catalog.listProducts();
  return PUBLISHED_LOCALES.flatMap((locale) => products.map((p) => ({ locale, slug: p.slug })));
}

type Params = Promise<{ locale: string; slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, slug } = await params;
  const product = await getServices().catalog.getProduct(slug);
  if (!product) return {};
  return {
    title: `${product.name} — Onyx Armor`,
    description: pick(product.summary, locale as Locale),
  };
}

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

/** Basic product page (T3.6). The full layout — sticky vest, gallery, FAQ — arrives in F5. */
export default async function ProductPage({ params }: { params: Params }) {
  const { locale: rawLocale, slug } = await params;
  setRequestLocale(rawLocale);
  const locale = rawLocale as Locale;
  const { catalog } = getServices();
  const product = await catalog.getProduct(slug);
  if (!product) notFound();
  const all = await catalog.listProducts();

  const [t, tc, tp, ta] = await Promise.all([
    getTranslations('Product'),
    getTranslations('Catalog'),
    getTranslations('Professions'),
    getTranslations('A11y'),
  ]);
  const profession = product.kind === 'carrier' ? product.professions[0] : undefined;
  const hero = product.images[0];

  return (
    <PageTransition>
      <main id="main" tabIndex={-1} className="pt-16">
        <Section space="md">
          <Container className="grid gap-10 lg:grid-cols-2">
            <ViewTransition
              name={productImageTransitionName(product.slug)}
              share="morph"
              default="none"
            >
              <div className="bg-bone rounded-card relative aspect-square overflow-hidden">
                {hero ? (
                  <Image
                    src={hero.src}
                    alt={pick(hero.alt, locale)}
                    fill
                    loading="eager"
                    fetchPriority="high"
                    sizes="(min-width: 1024px) 50vw, 100vw"
                    className="object-contain mix-blend-multiply"
                  />
                ) : null}
              </div>
            </ViewTransition>
            <div className="space-y-6">
              <Breadcrumbs
                label={ta('breadcrumb')}
                items={[
                  { label: 'Onyx Armor', href: '/' },
                  ...(profession ? [{ label: tp(profession), href: `/${profession}/` }] : []),
                  { label: product.name },
                ]}
                renderLink={(href, children) => <Link href={href}>{children}</Link>}
              />
              <Eyebrow>{product.kind === 'panel' ? tc('panel') : tc('carrier')}</Eyebrow>
              <Heading level={1} size="xl">
                {product.name}
              </Heading>
              <Text size="lg" tone="muted">
                {pick(product.summary, locale)}
              </Text>
              <ProtectionSummary
                product={product}
                all={all}
                accepts={(levels) => tc('accepts', { levels })}
              />
              <AddToQuoteButton slug={product.slug} name={product.name} size="lg" />
              {product.datasheet ? (
                <a
                  href={`${basePath}${product.datasheet.href}`}
                  className="inline-flex min-h-11 items-center gap-2 font-semibold underline underline-offset-4"
                >
                  <FileDown aria-hidden="true" className="size-5" />
                  {t('datasheet')}
                </a>
              ) : null}
            </div>
          </Container>
        </Section>

        <Section tone="raised" space="md">
          <Container className="grid gap-12 lg:grid-cols-2">
            <div>
              <Heading level={2} size="md" className="mb-6">
                {t('features')}
              </Heading>
              <ul className="list-disc space-y-2 pl-5">
                {pick(product.features, locale).map((feature) => (
                  <li key={feature}>{feature}</li>
                ))}
              </ul>
            </div>
            <SpecTable caption={t('protection')} rows={specRows(product, t)} />
          </Container>
        </Section>
      </main>
    </PageTransition>
  );
}

function ProtectionSummary({
  product,
  all,
  accepts,
}: {
  product: Product;
  all: readonly Product[];
  accepts: (levels: string) => string;
}) {
  if (product.kind === 'panel') {
    return isVerified(product.nij) ? <NijBadge claim={product.nij} /> : null;
  }
  const levels = distinctLevels(acceptedPanelClaims(product, all), '0101.06');
  return levels.length > 0 ? (
    <p className="text-ink-300 font-semibold">{accepts(levels.join(', '))}</p>
  ) : null;
}

type Translate = Awaited<ReturnType<typeof getTranslations<'Product'>>>;

function specRows(product: Product, t: Translate): SpecRow[] {
  const rows: SpecRow[] = [];
  if (product.kind === 'panel' && isVerified(product.nij)) {
    rows.push({ label: t('model'), value: product.nij.model });
    if (product.arealDensityPsf) rows.push({ label: t('areal'), value: product.arealDensityPsf });
    if (product.fit) rows.push({ label: t('fit'), value: t('fitValue', { fit: product.fit }) });
    if (product.sizes.length) rows.push({ label: t('sizes'), value: product.sizes.join(', ') });
  }
  if (product.kind === 'carrier') {
    rows.push({ label: t('materials'), value: product.materials.en.join(' · ') });
    if (product.weightBySize) {
      rows.push({
        label: t('weight'),
        value: Object.entries(product.weightBySize)
          .map(([size, lb]) => `${size} ${lb}`)
          .join(' · '),
      });
    }
  }
  if (product.colors.length) rows.push({ label: t('colors'), value: product.colors.join(', ') });
  if (product.catalogNumber) rows.push({ label: t('catalogNumber'), value: product.catalogNumber });
  return rows;
}
