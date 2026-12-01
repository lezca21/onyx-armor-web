import { ArrowRight } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { buttonVariants } from '@/components/ui/button';
import { image } from '@/content/images';
import type { Company } from '@/domain/company';
import type { Locale } from '@/domain/localized';
import { pick } from '@/domain/localized';
import type { Carrier } from '@/domain/product';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/cn';
import { VestStageView, type StageStep } from './vest-stage-view';

/** Patrol photos used by the stage, in frame order (all Onyx product photos). */
const FRAMES = [
  'products/patrol/studio',
  'products/patrol/06',
  'products/patrol/01',
  'products/patrol/03',
  'products/patrol/05',
  'products/patrol/02',
];
/** Frames offered as color swatches: the black, grey, green and navy photos. */
const SWATCHES = [2, 3, 4, 5];
const TOTAL_STEPS = 4;

/**
 * 03 · "The vest on one side" (OTTO): the Patrol carrier stays fixed while four steps scroll
 * past — protection, fit, colors and made-to-spec — ending in the quote and product links.
 */
export async function VestStage({
  carrier,
  company,
  locale,
}: {
  carrier: Carrier;
  company: Company;
  locale: Locale;
}) {
  const t = await getTranslations('VestStage');
  const frames = FRAMES.map((id) => {
    const photo = image(id);
    return { src: photo.src, alt: pick(photo.alt, locale) };
  });
  const label = (n: number) => t('step', { n, total: TOTAL_STEPS });
  const steps: StageStep[] = [
    {
      id: 'protection',
      label: label(1),
      title: t('protectionTitle'),
      body: <p>{t('protectionBody')}</p>,
      frame: 0,
    },
    {
      id: 'fit',
      label: label(2),
      title: t('fitTitle'),
      body: (
        <p>
          {t('fitBody', {
            days: company.warranty.fitGuaranteeDays,
            panels: company.warranty.panelsMonths,
            carriers: company.warranty.carriersMonths,
          })}
        </p>
      ),
      frame: 1,
    },
    {
      id: 'color',
      label: label(3),
      title: t('colorTitle'),
      body: (
        <p>
          {t('colorBody', {
            count: carrier.colors.length,
            list: carrier.colors.join(', '),
            shown: SWATCHES.length,
          })}
        </p>
      ),
      frame: 4,
    },
    {
      id: 'custom',
      label: label(4),
      title: t('customTitle'),
      body: <p>{t('customBody')}</p>,
      frame: 5,
    },
  ];

  return (
    <section aria-labelledby="stage-title" className="bg-bone text-ink-950">
      <div className="flex flex-wrap items-end justify-between gap-4 px-5 pt-20 pb-10 sm:px-8 lg:px-12 lg:pt-32">
        <h2 id="stage-title" className="display max-w-[14ch] text-5xl sm:text-7xl lg:text-8xl">
          {t('title')}
        </h2>
        <p className="eyebrow text-ink-600 font-mono">{t('index')}</p>
      </div>
      <VestStageView
        frames={frames}
        steps={steps}
        swatches={SWATCHES}
        swatchStep="color"
        swatchLabel={t('colorPick')}
        footer={
          <div className="flex flex-wrap gap-3 pt-2">
            <Link href="/quote/" className={buttonVariants({ size: 'lg' })}>
              {t('quote')}
            </Link>
            <Link
              href={`/products/${carrier.slug}/`}
              className={cn(
                buttonVariants({ variant: 'secondary', size: 'lg' }),
                'border-ink-950/40 text-ink-950 hover:border-ink-950',
              )}
            >
              {t('view')}
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
        }
      />
    </section>
  );
}
