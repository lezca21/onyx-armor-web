import { ArrowUpRight } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { InfoBlock, PageIntro } from '@/components/ui/page-intro';
import { image } from '@/content/images';
import { pick, type Locale } from '@/domain/localized';
import { NIJ_LEVELS } from '@/domain/nij';
import { VerifyNij, type VerifiedPanelRow } from '@/features/home/verify-nij';

/** Closest 0101.07 level for each 0101.06 level Onyx works with (NIJ transition guidance). */
const LEVEL_MAP: readonly [string, string][] = [
  ['II', 'HG1'],
  ['IIIA', 'HG2'],
  ['III', 'RF1'],
  ['IV', 'RF3'],
];

/** NIJ standards page (F8): how to verify, the 0101.07 transition and Onyx's listed panels. */
export async function NijContent({ rows, locale }: { rows: VerifiedPanelRow[]; locale: Locale }) {
  const t = await getTranslations('Nij');
  const photo = image('products/ballistics/03');
  const steps = t.raw('steps') as { title: string; body: string }[];
  const cplUrl = rows[0]?.claim.cplUrl;
  const model = rows[0]?.claim.model ?? '';
  const known07: readonly string[] = NIJ_LEVELS['0101.07'];

  return (
    <>
      <PageIntro
        eyebrow={t('eyebrow')}
        title={t('title')}
        lead={t('lead')}
        photo={{ src: photo.src, alt: pick(photo.alt, locale) }}
      />
      <InfoBlock id="verify-steps" index={t('stepsIndex')}>
        <ol className="rounded-card bg-ink-700 grid gap-px overflow-hidden md:grid-cols-3">
          {steps.map((step, i) => (
            <li key={step.title} className="bg-ink-950 space-y-4 p-6 sm:p-8">
              <p className="display text-ink-400 text-6xl">{String(i + 1).padStart(2, '0')}</p>
              <p className="display text-3xl">{step.title}</p>
              <p className="text-ink-200">{step.body.replace('{model}', model)}</p>
            </li>
          ))}
        </ol>
        {cplUrl ? (
          <a
            href={cplUrl}
            target="_blank"
            rel="noreferrer"
            className="decoration-accent-text inline-flex min-h-11 items-center gap-2 font-semibold underline decoration-2 underline-offset-8"
          >
            {t('openCpl')}
            <ArrowUpRight aria-hidden="true" className="size-4" />
          </a>
        ) : null}
      </InfoBlock>
      <InfoBlock id="levels" index={t('mapIndex')} title={t('mapTitle')} tone="light">
        <p className="text-ink-800 max-w-2xl text-lg">{t('mapBody')}</p>
        <table className="w-full max-w-2xl text-left">
          <thead>
            <tr className="eyebrow text-ink-600 border-ink-950/20 border-b font-mono">
              <th scope="col" className="py-4 font-medium">
                {t('mapOld')}
              </th>
              <th scope="col" className="py-4 font-medium">
                {t('mapNew')}
              </th>
            </tr>
          </thead>
          <tbody>
            {LEVEL_MAP.filter(([, next]) => known07.includes(next)).map(([old, next]) => (
              <tr key={old} className="border-ink-950/10 border-b">
                <th scope="row" className="display py-5 text-5xl font-semibold">
                  {old}
                </th>
                <td className="display py-5 text-5xl">→ {next}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </InfoBlock>
      <VerifyNij rows={rows} index={t('panelsIndex')} />
      <InfoBlock id="scope" index={t('scopeIndex')}>
        <p className="display max-w-3xl text-4xl sm:text-5xl">{t('scopeBody')}</p>
        <p className="text-ink-300 text-sm">{t('scopeSource')}</p>
      </InfoBlock>
    </>
  );
}
