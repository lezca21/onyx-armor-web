import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { pick, type Locale } from '@/domain/localized';
import { isVerified, type VerifiedNijClaim } from '@/domain/nij';
import { Profession, type BallisticPanel, type Carrier, type Product } from '@/domain/product';
import { acceptedPanelClaims } from '@/domain/protection';
import { CarrierRows } from '@/features/catalog/carrier-rows';
import { LevelGuide } from '@/features/catalog/level-guide';
import { PanelFinder, type FinderPanel } from '@/features/catalog/panel-finder';
import { ProfessionHero } from '@/features/catalog/profession-hero';
import { PUBLISHED_LOCALES } from '@/i18n/routing';
import { getServices } from '@/infrastructure/container';
import { PageTransition } from '@/lib/motion/page-transition';

export const dynamicParams = false;

/** One page per profession that has published products, per published locale. */
export async function generateStaticParams() {
  const professions = await getServices().catalog.listProfessions();
  return PUBLISHED_LOCALES.flatMap((locale) =>
    professions.map((profession) => ({ locale, profession })),
  );
}

type Params = Promise<{ locale: string; profession: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, profession } = await params;
  const tp = await getTranslations({ locale, namespace: 'Professions' });
  return { title: `${tp(profession)} — Onyx Armor` };
}

const isCarrier = (p: Product): p is Carrier => p.kind === 'carrier';

/** Ballistic (0101.06) panels with a verified claim: the only ones the finder may show. */
function listedPanels(all: readonly Product[]): (BallisticPanel & { nij: VerifiedNijClaim })[] {
  return all.flatMap((p) =>
    p.kind === 'panel' && isVerified(p.nij) && p.nij.standard === '0101.06'
      ? [p as BallisticPanel & { nij: VerifiedNijClaim }]
      : [],
  );
}

function lightestOf(panels: BallisticPanel[], level: string): BallisticPanel | undefined {
  return panels
    .filter((p) => p.nij.status === 'verified' && p.nij.level === level && p.arealDensityPsf)
    .sort((a, b) => (a.arealDensityPsf ?? 0) - (b.arealDensityPsf ?? 0))[0];
}

/**
 * Profession page (F7): editorial header → carriers as editorial rows → panel finder with
 * filters → "What level do I need?". Data comes through the catalog port.
 */
export default async function ProfessionPage({ params }: { params: Params }) {
  const { locale: raw, profession: rawProfession } = await params;
  setRequestLocale(raw);
  const locale = raw as Locale;
  const parsed = Profession.safeParse(rawProfession);
  if (!parsed.success) notFound();
  const profession = parsed.data;

  const { catalog } = getServices();
  const [t, inProfession, all, professions] = await Promise.all([
    getTranslations('Profession'),
    catalog.listByProfession(profession),
    catalog.listProducts(),
    catalog.listProfessions(),
  ]);

  const carriers = inProfession.filter(isCarrier).map((carrier) => {
    const claims = acceptedPanelClaims(carrier, all).filter((c) => c.standard === '0101.06');
    const byLevel = new Map<string, VerifiedNijClaim>();
    for (const claim of claims) if (!byLevel.has(claim.level)) byLevel.set(claim.level, claim);
    return { carrier, levels: [...byLevel.values()] };
  });

  const panels = listedPanels(all);
  const levels = ['II', 'IIIA'].filter((level) => panels.some((p) => p.nij.level === level));
  const finderPanels: FinderPanel[] = panels.map((p) => {
    const photo = p.images[0];
    return {
      slug: p.slug,
      name: p.name,
      level: p.nij.level,
      fit: p.fit,
      claim: p.nij,
      density: p.arealDensityPsf ? t('density', { value: p.arealDensityPsf }) : undefined,
      image: photo ? { src: photo.src, alt: pick(photo.alt, locale) } : undefined,
    };
  });

  return (
    <PageTransition>
      <main id="main" tabIndex={-1}>
        <ProfessionHero
          profession={profession}
          professions={professions}
          carrierCount={carriers.length}
          locale={locale}
        />
        <CarrierRows rows={carriers} locale={locale} />
        {finderPanels.length > 0 ? (
          <section
            aria-labelledby="finder-title"
            className="bg-ink-900 space-y-10 px-5 py-20 sm:px-8 sm:py-28 lg:px-12"
          >
            <div className="max-w-3xl space-y-4">
              <p className="eyebrow text-ink-300 font-mono">{t('finderIndex')}</p>
              <h2 id="finder-title" className="display text-5xl sm:text-7xl">
                {t('finderTitle')}
              </h2>
              <p className="text-ink-200 text-lg">{t('finderBody')}</p>
            </div>
            <PanelFinder
              panels={finderPanels}
              levels={levels}
              labels={{
                level: t('level'),
                fit: t('fit'),
                all: t('all'),
                fitMale: t('fitMale'),
                fitFemale: t('fitFemale'),
                clear: t('clear'),
                results: Array.from({ length: finderPanels.length + 1 }, (_, count) =>
                  t('results', { count }),
                ),
              }}
            />
          </section>
        ) : null}
        <LevelGuide lightest={{ II: lightestOf(panels, 'II'), IIIA: lightestOf(panels, 'IIIA') }} />
      </main>
    </PageTransition>
  );
}
