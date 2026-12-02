import { getTranslations } from 'next-intl/server';
import { ArrowDown } from 'lucide-react';
import { ButtonArrow, buttonVariants } from '@/components/ui/button';
import type { Company } from '@/domain/company';
import { VestStage3D } from '@/features/vest3d/vest-stage-3d';
import { Link } from '@/i18n/navigation';

/** Still render of the 3D vest: first paint and fallback (scripts/render-vest-poster.mjs). */
export const VEST_POSTER = '/images/vest/onyx-vest-poster.webp';

/**
 * Home hero (F15), an asymmetric stage after OTTO: the 3D vest on the right reacts to the
 * pointer under a moving key light, a giant outlined wordmark sits behind it, and the Onyx motto
 * (from onyxarmor.com) rises in line by line on the left. All text is HTML; the canvas is
 * decorative. Facts in the data strip come from the company content (verified levels, ISO
 * certificate, Miami factory).
 */
export async function Hero({ company, levels }: { company: Company; levels: string[] }) {
  const t = await getTranslations('Hero');
  const lines = t.raw('titleLines') as string[];
  const iso = company.certifications.find((c) => c.id === 'iso-9001');
  const facts = [
    ...(levels.length ? [{ value: levels.join(' · '), label: t('factLevels') }] : []),
    { value: 'Miami, FL', label: t('factOrigin') },
    ...(iso ? [{ value: 'ISO 9001:2015', label: t('factIso') }] : []),
  ];

  return (
    <section
      aria-labelledby="hero-title"
      className="bg-ink-950 relative isolate flex min-h-[44rem] flex-col overflow-hidden lg:h-svh"
    >
      {/* Stage light, blueprint grid and the Impact-red slash: decorative. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(60%_70%_at_72%_45%,#16406b_0%,#0a2a4a_35%,transparent_70%)]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 [background-image:linear-gradient(rgba(164,176,190,0.06)_1px,transparent_1px),linear-gradient(90deg,rgba(164,176,190,0.06)_1px,transparent_1px)] [mask-image:radial-gradient(70%_70%_at_70%_50%,black,transparent)] [background-size:64px_64px]"
      />
      <span
        aria-hidden="true"
        className="display pointer-events-none absolute right-[-2vw] bottom-[-3vw] -z-10 text-[30vw] leading-none text-transparent [-webkit-text-stroke:1px_rgba(164,176,190,0.18)]"
      >
        Onyx
      </span>
      <span
        aria-hidden="true"
        className="bg-impact absolute top-[-10%] right-[34%] -z-10 hidden h-[75%] w-2.5 rotate-[28deg] lg:block"
      />

      {/* The vest: top half on phones, right side from lg. */}
      <VestStage3D
        mode="hero"
        priority
        poster={{ src: VEST_POSTER, alt: t('posterAlt') }}
        className="mt-16 h-[30svh] min-h-[12rem] w-full sm:h-[44svh] lg:absolute lg:top-0 lg:right-0 lg:mt-0 lg:h-full lg:w-[58%]"
      />

      <div className="relative mx-auto flex w-full max-w-[1600px] flex-1 flex-col px-5 pb-8 sm:px-8 lg:px-12 lg:pt-[24svh] lg:pb-10">
        <div className="max-w-[46rem] space-y-4 sm:space-y-6">
          <p className="eyebrow text-ink-200 motion-safe:animate-[rise-in_700ms_var(--ease-out-quart)_both]">
            {t('eyebrow')}
          </p>
          <h1 id="hero-title" className="display text-[clamp(3.4rem,9.5vw,10.5rem)] leading-[0.86]">
            {lines.map((line, i) => (
              <span key={line} className="block overflow-hidden pb-[0.04em]">
                <span
                  className="block motion-safe:animate-[line-up_900ms_var(--ease-out-quart)_both]"
                  style={{ animationDelay: `${120 + i * 110}ms` }}
                >
                  {i === lines.length - 1 ? <span className="text-impact">{line}</span> : line}
                </span>
                {/* Keeps the words apart for screen readers and text copy. */}
                {i < lines.length - 1 ? ' ' : null}
              </span>
            ))}
          </h1>
          <p className="text-ink-200 hidden max-w-lg text-lg motion-safe:animate-[rise-in_800ms_var(--ease-out-quart)_450ms_both] sm:block">
            {t('body')}
          </p>
          <div className="flex flex-col items-start gap-3 pt-2 motion-safe:animate-[rise-in_800ms_var(--ease-out-quart)_560ms_both] sm:flex-row sm:flex-wrap sm:items-center">
            <Link href="/products/" className={buttonVariants({ size: 'lg' })}>
              {t('products')}
              <ButtonArrow />
            </Link>
            <Link href="/quote/" className={buttonVariants({ variant: 'secondary', size: 'lg' })}>
              {t('quote')}
            </Link>
          </div>
        </div>

        <div className="mt-auto flex flex-wrap items-end justify-between gap-6 pt-12">
          <dl className="border-ink-700 grid grid-cols-3 gap-x-8 border-t pt-4 sm:gap-x-12">
            {facts.map((f) => (
              <div key={f.label} className="flex flex-col-reverse gap-1">
                <dt className="text-ink-300 text-xs tracking-[0.18em] uppercase">{f.label}</dt>
                <dd className="display text-2xl sm:text-3xl">{f.value}</dd>
              </div>
            ))}
          </dl>
          <div className="text-ink-300 flex items-center gap-6 text-xs">
            <span>{t('modelNote')}</span>
            <a
              href="#manifesto"
              className="hover:text-ink-50 hidden min-h-11 items-center gap-2 tracking-[0.2em] uppercase lg:inline-flex"
            >
              <ArrowDown aria-hidden="true" className="size-4 motion-safe:animate-bounce" />
              {t('scroll')}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
