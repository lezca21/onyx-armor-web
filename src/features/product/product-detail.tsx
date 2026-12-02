import { ArrowUpRight, FileDown, Phone } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import type { ReactNode } from 'react';
import { Breadcrumbs } from '@/components/ui/breadcrumbs';
import { Accordion } from '@/components/ui/disclosure';
import { NijBadge } from '@/components/ui/nij-badge';
import { ProductCard } from '@/components/ui/product-card';
import type { Company } from '@/domain/company';
import { pick, type Locale } from '@/domain/localized';
import { isVerified, type VerifiedNijClaim } from '@/domain/nij';
import { toSummary, type BallisticPanel, type Carrier, type Product } from '@/domain/product';
import { AddToQuoteButton } from '@/features/quote/add-to-quote-button';
import { Link } from '@/i18n/navigation';
import { productImageTransitionName } from '@/lib/motion/page-transition';
import { ProductGallery } from './product-gallery';

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

type Translate = Awaited<ReturnType<typeof getTranslations<'Product'>>>;

/** A numbered band of the details column (Vonder-style index + large title). */
function Block({
  id,
  index,
  title,
  children,
}: {
  id: string;
  index: string;
  title?: string;
  children: ReactNode;
}) {
  return (
    <section
      data-reveal
      aria-labelledby={id}
      className="border-ink-700 space-y-6 border-t py-12 sm:py-16"
    >
      <h2 id={id} className="eyebrow text-ink-300 font-mono">
        {index}
      </h2>
      {title ? <p className="display text-3xl sm:text-4xl">{title}</p> : null}
      {children}
    </section>
  );
}

interface PanelRow {
  panel: BallisticPanel;
  claim: VerifiedNijClaim;
}

function acceptedPanels(carrier: Carrier, all: readonly Product[]): PanelRow[] {
  return carrier.compatiblePanels.flatMap((slug) => {
    const panel = all.find((p) => p.slug === slug);
    return panel?.kind === 'panel' && panel.status === 'published' && isVerified(panel.nij)
      ? [{ panel, claim: panel.nij }]
      : [];
  });
}

function specRows(product: Product, t: Translate, locale: Locale) {
  const rows: { label: string; value: string }[] = [];
  if (product.kind === 'panel' && isVerified(product.nij)) {
    rows.push({ label: t('model'), value: product.nij.model });
    if (product.arealDensityPsf) {
      rows.push({ label: t('areal'), value: String(product.arealDensityPsf) });
    }
    if (product.fit) rows.push({ label: t('fit'), value: t('fitValue', { fit: product.fit }) });
    if (product.sizes.length) rows.push({ label: t('sizes'), value: product.sizes.join(', ') });
  }
  if (product.kind === 'carrier') {
    rows.push({ label: t('materials'), value: pick(product.materials, locale).join(' · ') });
    if (product.platePockets.length) {
      rows.push({ label: t('platePockets'), value: product.platePockets.join(' · ') });
    }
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

/**
 * Product page body (F5). OTTO: the vest stays fixed on a light panel on one side while the
 * details scroll on the other. Vonder: a giant name and numbered blocks (features, protection,
 * specifications, warranty, questions). Benchmark: quote and datasheet above the fold, NIJ
 * claims only from verified panels with a link to the official list.
 */
export async function ProductDetail({
  product,
  all,
  related,
  company,
  locale,
}: {
  product: Product;
  all: readonly Product[];
  related: Product[];
  company: Company;
  locale: Locale;
}) {
  const [t, tc, tp, ta] = await Promise.all([
    getTranslations('Product'),
    getTranslations('Catalog'),
    getTranslations('Professions'),
    getTranslations('A11y'),
  ]);
  const profession = product.kind === 'carrier' ? product.professions[0] : undefined;
  const total = product.images.length;
  const gallery = product.images.map((img) => ({
    src: img.src,
    alt: pick(img.alt, locale),
    width: img.width,
  }));
  const panels = product.kind === 'carrier' ? acceptedPanels(product, all) : [];
  const ownClaim = product.kind === 'panel' && isVerified(product.nij) ? product.nij : undefined;
  const exampleModel = ownClaim?.model ?? panels[0]?.claim.model ?? '';
  const { warranty } = company;

  const faq = [
    ...(product.kind === 'carrier'
      ? [{ id: 'certified', q: t('faqCertifiedQ'), a: t('faqCertifiedA', { name: product.name }) }]
      : []),
    ...(exampleModel
      ? [{ id: 'verify', q: t('faqVerifyQ'), a: t('faqVerifyA', { model: exampleModel }) }]
      : []),
    {
      id: 'fit',
      q: t('faqFitQ'),
      a: t('faqFitA', {
        days: warranty.fitGuaranteeDays,
        panels: warranty.panelsMonths,
        carriers: warranty.carriersMonths,
      }),
    },
    { id: 'sizes', q: t('faqSizesQ'), a: t('faqSizesA') },
  ];

  return (
    <>
      <div className="lg:grid lg:grid-cols-2">
        {/* OTTO: the vest on one side. */}
        <div className="bg-bone text-ink-950 px-5 pt-20 pb-6 sm:px-8 lg:sticky lg:top-0 lg:h-svh lg:px-12 lg:pt-24 lg:pb-10">
          <ProductGallery
            images={gallery}
            transitionName={productImageTransitionName(product.slug)}
            photoLabels={gallery.map((_, i) => t('photo', { n: i + 1, total }))}
            countLabels={gallery.map((_, i) => t('photoCount', { n: i + 1, total }))}
            zoomLabel={t('zoom')}
          />
        </div>

        <div className="px-5 sm:px-8 lg:px-12">
          <div className="space-y-6 pt-10 pb-12 lg:min-h-svh lg:pt-28">
            <Breadcrumbs
              label={ta('breadcrumb')}
              items={[
                { label: 'Onyx Armor', href: '/' },
                ...(profession ? [{ label: tp(profession), href: `/${profession}/` }] : []),
                { label: product.name },
              ]}
              renderLink={(href, children) => <Link href={href}>{children}</Link>}
            />
            <p className="eyebrow text-ink-300 font-mono">
              {product.kind === 'panel' ? tc('panel') : tc('carrier')}
              {product.catalogNumber ? ` · ${product.catalogNumber}` : ''}
            </p>
            <h1 className="display text-6xl sm:text-8xl xl:text-[9rem]">{product.name}</h1>
            <p className="text-ink-200 max-w-lg text-lg">{pick(product.summary, locale)}</p>
            {ownClaim ? <NijBadge claim={ownClaim} /> : null}
            {panels.length > 0 ? (
              <ul className="flex flex-wrap gap-2" aria-label={t('acceptsTitle')}>
                {[...new Set(panels.map((p) => p.claim.level))].map((level) => {
                  const claim = panels.find((p) => p.claim.level === level)?.claim;
                  return claim ? (
                    <li key={level}>
                      <NijBadge claim={claim} />
                    </li>
                  ) : null;
                })}
              </ul>
            ) : null}
            <div className="flex flex-wrap items-start gap-3 pt-2">
              <AddToQuoteButton slug={product.slug} name={product.name} size="lg" />
              <a
                href={`tel:${company.phone.e164}`}
                className="border-ink-50/40 hover:border-ink-50 inline-flex min-h-11 items-center gap-2 rounded-full border px-7 py-3.5 font-semibold"
              >
                <Phone aria-hidden="true" className="size-4" />
                {t('advisor')}
              </a>
            </div>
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

          <Block id="features" index={t('indexFeatures')}>
            <ol className="divide-ink-700 divide-y">
              {pick(product.features, locale).map((feature, i) => (
                <li key={feature} className="flex gap-6 py-4 text-lg">
                  <span className="text-ink-400 w-8 shrink-0 font-mono text-sm leading-7">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  {feature}
                </li>
              ))}
            </ol>
          </Block>

          {panels.length > 0 || ownClaim ? (
            <Block
              id="protection"
              index={t('indexProtection')}
              title={ownClaim ? t('panelTitle') : t('acceptsTitle')}
            >
              <p className="text-ink-300 max-w-lg">
                {ownClaim ? t('panelBody') : t('acceptsBody')}
              </p>
              <ul className="divide-ink-700 border-ink-700 divide-y border-y">
                {(ownClaim
                  ? [{ name: product.name, slug: undefined, claim: ownClaim }]
                  : panels.map((p) => ({ name: p.panel.name, slug: p.panel.slug, claim: p.claim }))
                ).map(({ name, slug, claim }) => (
                  <li
                    key={claim.model}
                    className="grid gap-2 py-5 sm:grid-cols-[1fr_auto] sm:items-center"
                  >
                    <div>
                      {slug ? (
                        <Link
                          href={`/products/${slug}/`}
                          className="display inline-flex items-center gap-2 text-2xl hover:underline"
                        >
                          {name}
                          <ArrowUpRight aria-hidden="true" className="size-5" />
                        </Link>
                      ) : (
                        <p className="display text-2xl">{name}</p>
                      )}
                      <p className="text-ink-300 font-mono text-xs">
                        {claim.model}
                        {claim.testId ? ` · ${t('testId')} ${claim.testId}` : ''}
                      </p>
                    </div>
                    <NijBadge claim={claim} />
                  </li>
                ))}
              </ul>
            </Block>
          ) : null}

          <Block id="specs" index={t('indexSpecs')}>
            <dl className="divide-ink-700 border-ink-700 divide-y border-y">
              {specRows(product, t, locale).map((row) => (
                <div key={row.label} className="grid gap-1 py-4 sm:grid-cols-[2fr_3fr] sm:gap-6">
                  <dt className="text-ink-300 text-sm">{row.label}</dt>
                  <dd>{row.value}</dd>
                </div>
              ))}
            </dl>
          </Block>

          <Block id="warranty" index={t('indexWarranty')}>
            <dl className="grid gap-8 sm:grid-cols-3">
              {[
                {
                  value: warranty.panelsMonths,
                  unit: t('months'),
                  label: t('warrantyPanels'),
                },
                {
                  value: warranty.carriersMonths,
                  unit: t('months'),
                  label: t('warrantyCarriers'),
                },
                { value: warranty.fitGuaranteeDays, unit: t('days'), label: t('warrantyFit') },
              ].map((item) => (
                <div key={item.label} className="flex flex-col gap-2">
                  <dt className="text-ink-300 order-2 text-sm">{item.label}</dt>
                  <dd className="order-1 flex items-baseline gap-2">
                    <span className="display text-7xl leading-none">{item.value}</span>
                    <span className="eyebrow text-ink-300 font-mono">{item.unit}</span>
                  </dd>
                </div>
              ))}
            </dl>
          </Block>

          <Block id="faq" index={t('indexFaq')}>
            <Accordion
              items={faq.map((item) => ({
                id: item.id,
                title: item.q,
                content: <p>{item.a}</p>,
              }))}
            />
          </Block>
        </div>
      </div>

      {related.length > 0 ? (
        <section
          aria-labelledby="related-title"
          className="bg-ink-900 px-5 py-16 sm:px-8 sm:py-24 lg:px-12"
        >
          <h2 id="related-title" className="display mb-10 text-4xl sm:text-6xl">
            {profession ? t('related', { profession: tp(profession) }) : t('relatedPanels')}
          </h2>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item) => (
              <li key={item.slug}>
                <ProductCard
                  className="h-full"
                  product={toSummary(item)}
                  locale={locale}
                  eyebrow={item.kind === 'panel' ? tc('panel') : tc('carrier')}
                  link={(children, className) => (
                    <Link href={`/products/${item.slug}/`} className={className}>
                      {children}
                    </Link>
                  )}
                  imageTransitionName={productImageTransitionName(item.slug)}
                  action={<AddToQuoteButton slug={item.slug} name={item.name} />}
                />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {/* Mobile: the quote action stays one tap away. */}
      <div className="bg-ink-950/95 border-ink-700 sticky bottom-0 z-20 flex items-center justify-between gap-3 border-t px-5 py-3 backdrop-blur lg:hidden">
        <p className="display truncate text-xl">{product.name}</p>
        <AddToQuoteButton slug={product.slug} name={product.name} />
      </div>
    </>
  );
}
