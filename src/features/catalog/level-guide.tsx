import { getTranslations } from 'next-intl/server';
import type { BallisticPanel } from '@/domain/product';

/**
 * "What level do I need?" (T7.5): Level II and IIIA side by side — the rounds each level is
 * tested against (NIJ Standard-0101.06) and the lightest Onyx panel of each level (datasheet
 * areal density). It informs; the agency's policy decides.
 */
export async function LevelGuide({
  lightest,
}: {
  lightest: Record<'II' | 'IIIA', BallisticPanel | undefined>;
}) {
  const t = await getTranslations('Profession');
  const columns = [
    { level: 'II', tested: t('guideII'), panel: lightest.II },
    { level: 'IIIA', tested: t('guideIIIA'), panel: lightest.IIIA },
  ] as const;

  return (
    <section
      aria-labelledby="guide-title"
      className="bg-bone text-ink-950 px-5 py-20 sm:px-8 sm:py-28 lg:px-12"
    >
      <div className="grid gap-12 lg:grid-cols-[5fr_7fr]">
        <div className="space-y-6">
          <p className="eyebrow text-ink-600 font-mono">{t('guideIndex')}</p>
          <h2 id="guide-title" className="display text-5xl sm:text-7xl">
            {t('guideTitle')}
          </h2>
          <p className="text-ink-800 max-w-md text-lg">{t('guideBody')}</p>
          <p className="text-ink-600 text-sm">{t('guideSource')}</p>
        </div>
        <div className="rounded-card bg-ink-950/15 grid gap-px overflow-hidden sm:grid-cols-2">
          {columns.map((column) => (
            <div key={column.level} data-reveal className="bg-bone flex flex-col gap-6 p-6 sm:p-8">
              <p className="display text-[7rem] leading-none">{column.level}</p>
              <dl className="space-y-5">
                <div>
                  <dt className="eyebrow text-ink-600 font-mono">{t('guideTested')}</dt>
                  <dd className="mt-1 text-lg">{column.tested}</dd>
                </div>
                {column.panel?.arealDensityPsf ? (
                  <div>
                    <dt className="eyebrow text-ink-600 font-mono">{t('guideLightest')}</dt>
                    <dd className="mt-1 text-lg">
                      {column.panel.name} · {t('density', { value: column.panel.arealDensityPsf })}
                    </dd>
                  </div>
                ) : null}
              </dl>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
