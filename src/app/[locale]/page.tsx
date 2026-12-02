import { setRequestLocale } from 'next-intl/server';
import { company } from '@/content/company';
import type { Locale } from '@/domain/localized';
import { isVerified } from '@/domain/nij';
import type { BallisticPanel, Carrier, Product } from '@/domain/product';
import { Closing } from '@/features/home/closing';
import { Factory } from '@/features/home/factory';
import { Featured } from '@/features/home/featured';
import { Hero } from '@/features/home/hero';
import { Manifesto } from '@/features/home/manifesto';
import { Numbers } from '@/features/home/numbers';
import { ProfessionsEditorial } from '@/features/home/professions-editorial';
import { VerifyNij, type VerifiedPanelRow } from '@/features/home/verify-nij';
import { VestStage } from '@/features/home/vest-stage';
import { getServices } from '@/infrastructure/container';
import { distinctLevels } from '@/domain/protection';
import { PageTransition } from '@/lib/motion/page-transition';

/** Featured models, in order; drafts and unknown slugs are skipped. */
const FEATURED = ['patrol', 'apollo', 'ems', 'pro-air-iiia'];
/** The carrier shown on the fixed "vest on one side" stage. */
const STAGE_CARRIER = 'patrol';
/** The panel whose areal density is shown in the numbers band (PRO-AIR II datasheet). */
const NUMBERS_PANEL = 'pro-air-ii';

const isCarrier = (p: Product | undefined): p is Carrier => p?.kind === 'carrier';
const isPanel = (p: Product | undefined): p is BallisticPanel => p?.kind === 'panel';

/**
 * Home, in the benchmark order and the look of the references: flashlight hero (OTTO) →
 * manifesto (Vonder) → professions (Thebe Magugu) → vest on one side (OTTO) → numbers → NIJ
 * verification → featured → Miami factory → quote.
 */
export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  setRequestLocale(raw);
  const locale = raw as Locale;

  const { catalog } = getServices();
  const [products, professions] = await Promise.all([
    catalog.listProducts(),
    catalog.listProfessions(),
  ]);
  const blocks = await Promise.all(
    professions.map(async (profession) => ({
      profession,
      products: await catalog.listByProfession(profession),
    })),
  );
  const bySlug = (slug: string) => products.find((p) => p.slug === slug);
  const stageCarrier = bySlug(STAGE_CARRIER);
  const numbersPanel = bySlug(NUMBERS_PANEL);
  const featured = FEATURED.map(bySlug).filter((p): p is Product => p !== undefined);
  const verified: VerifiedPanelRow[] = products.flatMap((p) =>
    p.kind === 'panel' && isVerified(p.nij) && p.nij.standard === '0101.06'
      ? [{ name: p.name, claim: p.nij }]
      : [],
  );

  // Highest level first, as agencies ask for it ("IIIA · II").
  const heroLevels = distinctLevels(
    verified.map((r) => r.claim),
    '0101.06',
  ).reverse();

  return (
    <PageTransition>
      <main id="main" tabIndex={-1}>
        <Hero company={company} levels={heroLevels} />
        <Manifesto />
        <ProfessionsEditorial blocks={blocks} locale={locale} />
        {isCarrier(stageCarrier) ? (
          <VestStage carrier={stageCarrier} company={company} locale={locale} />
        ) : null}
        {isPanel(numbersPanel) ? <Numbers company={company} lightPanel={numbersPanel} /> : null}
        {verified.length > 0 ? <VerifyNij rows={verified} /> : null}
        <Featured products={featured} locale={locale} />
        <Factory company={company} locale={locale} />
        <Closing company={company} />
      </main>
    </PageTransition>
  );
}
