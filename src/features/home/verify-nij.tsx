import { ArrowUpRight } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { Container } from '@/components/ui/layout';
import type { VerifiedNijClaim } from '@/domain/nij';

export interface VerifiedPanelRow {
  name: string;
  claim: VerifiedNijClaim;
}

/**
 * 05 · Verify it yourself (benchmark: an agency must be able to check NIJ in one step). Lists
 * only verified panels, each with its model and NIJ test ID and a link to the official CPL.
 */
export async function VerifyNij({
  rows,
  index,
}: {
  rows: VerifiedPanelRow[];
  /** Overrides the section index label when the block is reused on another page. */
  index?: string;
}) {
  const t = await getTranslations('Verify');
  const cplUrl = rows[0]?.claim.cplUrl;

  return (
    <section
      aria-labelledby="verify-title"
      className="deferred-section bg-ink-900 text-ink-50 py-20 sm:py-32"
    >
      <Container className="grid gap-12 lg:grid-cols-[5fr_7fr]">
        <div className="space-y-6">
          <p className="eyebrow text-ink-300 font-mono">{index ?? t('index')}</p>
          <h2 id="verify-title" className="display text-5xl sm:text-6xl">
            {t('title')}
          </h2>
          <p className="text-ink-200 max-w-md">{t('body')}</p>
          {cplUrl ? (
            <a
              href={cplUrl}
              target="_blank"
              rel="noreferrer"
              className="text-ink-50 decoration-accent-text inline-flex min-h-11 items-center gap-2 font-semibold underline decoration-2 underline-offset-8"
            >
              {t('open')}
              <ArrowUpRight aria-hidden="true" className="size-4" />
            </a>
          ) : null}
          <p className="text-ink-300 max-w-md text-sm">{t('next')}</p>
        </div>
        <div
          className="min-w-0 overflow-x-auto"
          role="region"
          aria-labelledby="verify-title"
          tabIndex={0}
        >
          <table className="w-full min-w-[520px] text-left">
            <thead>
              <tr className="eyebrow text-ink-300 border-ink-50/20 border-b font-mono">
                <th scope="col" className="py-4 pr-4 font-medium">
                  {t('model')}
                </th>
                <th scope="col" className="py-4 pr-4 font-medium">
                  {t('level')}
                </th>
                <th scope="col" className="py-4 font-medium">
                  {t('testId')}
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ name, claim }) => (
                <tr key={claim.model} className="border-ink-50/10 border-b">
                  <th scope="row" className="py-5 pr-4 align-baseline font-normal">
                    <span className="display block text-3xl">{name}</span>
                    <span className="text-ink-300 font-mono text-xs">{claim.model}</span>
                  </th>
                  <td className="py-5 pr-4 align-baseline">
                    {claim.level} · NIJ {claim.standard}
                  </td>
                  <td className="py-5 align-baseline font-mono">{claim.testId ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Container>
    </section>
  );
}
