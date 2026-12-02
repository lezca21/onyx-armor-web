import type { Metadata } from 'next';
import { ArrowRight, FileDown } from 'lucide-react';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { company } from '@/content/company';
import { pick, type Locale } from '@/domain/localized';
import { isVerified } from '@/domain/nij';
import type { Product } from '@/domain/product';
import { REGISTRATION_DAYS } from '@/domain/warranty-registration';
import { VEST_POSTER } from '@/features/home/hero';
import { VEST_PARTS, type VestPartId } from '@/features/vest3d/parts';
import { RegistrationForm } from '@/features/warranty/registration-form';
import { VestAssembly, type AssemblyLabel } from '@/features/warranty/vest-assembly';
import { Link } from '@/i18n/navigation';
import { getServices } from '@/infrastructure/container';
import { PageTransition } from '@/lib/motion/page-transition';

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Warranty' });
  return { title: `${t('eyebrow')} — Onyx Armor` };
}

/** The carrier whose datasheet describes the assembled parts. */
const LABEL_CARRIER = 'patrol';

/** A panel's verified claim as a label line; nothing when unverified (CLAUDE.md content rules). */
function panelLine(product: Product | undefined): string[] {
  if (product?.kind !== 'panel' || !isVerified(product.nij)) return [];
  const { level, standard, model } = product.nij;
  return [`${product.name}: Level ${level} · NIJ ${standard} (model ${model})`];
}

/**
 * Warranty (F15): the vest builds itself as you scroll, each part labelled with real product
 * facts (Patrol datasheet, verified panels); then the warranty terms as Onyx publishes them,
 * vest registration (demo) and the related terms.
 */
export default async function WarrantyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  setRequestLocale(raw);
  const locale = raw as Locale;
  const t = await getTranslations('Warranty');
  const ts = await getTranslations('Support');
  const products = await getServices().catalog.listProducts();
  const bySlug = (slug: string) => products.find((p) => p.slug === slug);
  const carrier = bySlug(LABEL_CARRIER);
  const features = carrier?.kind === 'carrier' ? pick(carrier.features, locale) : [];
  const materials = carrier?.kind === 'carrier' ? pick(carrier.materials, locale) : [];
  const feature = (...words: string[]) =>
    features.filter((f) => words.some((w) => f.toLowerCase().includes(w.toLowerCase())));
  const panelsListed = t('panelListed');

  const details: Record<VestPartId, string[]> = {
    'back-shell': materials,
    'back-panel': [...panelLine(bySlug('pro-air-iiia')), panelsListed],
    'front-panel': [...panelLine(bySlug('pro-air-ii')), panelsListed],
    'front-shell': feature('zipper'),
    shoulders: feature('drag'),
    'side-straps': feature('cummerbund'),
    molle: feature('molle'),
    details: feature('ID panels', 'pockets'),
  };
  const labels: AssemblyLabel[] = VEST_PARTS.map((part) => ({
    title: t(`parts.${part.id}`),
    details: details[part.id],
  }));
  const { warranty } = company;

  const terms = [
    {
      value: warranty.panelsMonths,
      unit: t('months'),
      title: t('panelsTitle'),
      body: ts('warrantyPanels', { months: warranty.panelsMonths }),
    },
    {
      value: warranty.carriersMonths,
      unit: t('months'),
      title: t('carriersTitle'),
      body: ts('warrantyCarriers', { months: warranty.carriersMonths }),
    },
    {
      value: warranty.fitGuaranteeDays,
      unit: t('days'),
      title: t('fitTitle'),
      body: ts('fitBody', { days: warranty.fitGuaranteeDays }),
    },
  ];

  return (
    <PageTransition>
      <main id="main" tabIndex={-1} className="overflow-x-clip">
        <header className="relative mx-auto max-w-[1600px] px-5 pt-32 pb-16 sm:px-8 lg:px-12 lg:pt-44">
          <span
            aria-hidden="true"
            className="bg-impact absolute -top-16 right-[6%] h-[28rem] w-2.5 rotate-[28deg]"
          />
          <div className="relative max-w-5xl space-y-6">
            <p className="eyebrow text-ink-300">{t('eyebrow')}</p>
            <h1 className="display text-[clamp(3.5rem,8vw,9.5rem)] leading-[0.88]">{t('title')}</h1>
            <p className="text-ink-200 max-w-2xl text-lg">{t('lead')}</p>
          </div>
        </header>

        <VestAssembly
          labels={labels}
          poster={{ src: VEST_POSTER, alt: t('posterAlt') }}
          note={t('modelNote')}
          heading={{ eyebrow: t('assemblyEyebrow'), title: t('assemblyTitle'), hint: t('hint') }}
        />

        <section
          aria-labelledby="terms-title"
          className="bg-bone text-ink-950 px-5 py-20 sm:px-8 lg:px-12 lg:py-28"
        >
          <div className="mx-auto max-w-[1600px] space-y-14">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div className="space-y-4">
                <p className="eyebrow text-ink-600">{t('termsEyebrow')}</p>
                <h2 id="terms-title" className="display text-6xl sm:text-8xl">
                  {t('termsTitle')}
                </h2>
              </div>
              <a
                href={`${basePath}/downloads/warranty.pdf`}
                className="hover:text-accent inline-flex min-h-11 items-center gap-2 font-medium underline underline-offset-4"
              >
                <FileDown aria-hidden="true" className="size-5" />
                {ts('docs.warranty')}
              </a>
            </div>
            <ol className="rounded-card bg-ink-950/15 grid gap-px overflow-hidden lg:grid-cols-3">
              {terms.map((term) => (
                <li key={term.title} className="bg-bone flex flex-col gap-4 p-8" data-reveal>
                  <p className="display flex items-baseline gap-3 leading-none">
                    <span className="text-[7rem]">{term.value}</span>
                    <span className="text-accent text-3xl">{term.unit}</span>
                  </p>
                  <h3 className="text-xl font-semibold">{term.title}</h3>
                  <p className="text-ink-600">{term.body}</p>
                </li>
              ))}
            </ol>
            <p className="text-ink-600 max-w-3xl">{ts('warrantyReturns')}</p>
          </div>
        </section>

        <section
          aria-labelledby="register-title"
          className="mx-auto grid max-w-[1600px] gap-12 px-5 py-20 sm:px-8 lg:grid-cols-12 lg:px-12 lg:py-28"
        >
          <div className="space-y-5 lg:col-span-4">
            <p className="eyebrow text-ink-300">{t('registerEyebrow')}</p>
            <h2 id="register-title" className="display text-6xl sm:text-7xl">
              {t('registerTitle', { days: REGISTRATION_DAYS })}
            </h2>
            <p className="text-ink-200 text-lg">{t('registerLead', { days: REGISTRATION_DAYS })}</p>
            <ul className="border-ink-700 divide-ink-700 divide-y border-y pt-2">
              {[
                { href: '/terms/' as const, label: t('relatedTerms') },
                { href: '/support/' as const, label: t('relatedSupport') },
              ].map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="group flex min-h-14 items-center justify-between gap-4 font-medium"
                  >
                    {link.label}
                    <ArrowRight
                      aria-hidden="true"
                      className="size-5 transition-transform group-hover:translate-x-1"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="lg:col-span-8">
            <RegistrationForm />
          </div>
        </section>

        <p className="text-ink-300 mx-auto max-w-[1600px] px-5 pb-10 text-sm sm:px-8 lg:px-12">
          {t('source')}
        </p>
      </main>
    </PageTransition>
  );
}
