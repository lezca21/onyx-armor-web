import Image from 'next/image';
import { getTranslations } from 'next-intl/server';
import { ArrowUpRight } from 'lucide-react';
import { image } from '@/content/images';
import { emphasisRuns, sectionsOf, type LegacyPage } from '@/domain/legacy-page';
import { pick, type Locale } from '@/domain/localized';
import { CountUp } from '@/features/home/count-up';
import { ManifestoReveal } from '@/features/home/manifesto-reveal';

/** Bold runs of the original text keep their emphasis (white, with an Impact-red underline). */
function Emphasis({ text, words = false }: { text: string; words?: boolean }) {
  return emphasisRuns(text).map((run, i) => {
    const content = words
      ? run.text.split(/(\s+)/).map((w, j) =>
          w.trim() ? (
            <span key={j} data-word>
              {w}
            </span>
          ) : (
            w
          ),
        )
      : run.text;
    return run.strong ? (
      <strong
        key={i}
        className="text-ink-50 decoration-impact font-semibold underline decoration-2 underline-offset-[0.2em]"
      >
        {content}
      </strong>
    ) : (
      <span key={i}>{content}</span>
    );
  });
}

/**
 * About (F15). Every heading, paragraph and figure is Onyx's own text from onyxarmor.com/about-us
 * (content/legacy/about-us.json), shown as published; only the layout is new. Four compositions:
 * an editorial title over a photo, the story read word by word, the figures on a light band, and
 * the facility over a full-bleed photo.
 */
export async function AboutContent({ page, locale }: { page: LegacyPage; locale: Locale }) {
  const t = await getTranslations('About');
  const [intro, story, leaders, facility] = sectionsOf(page.blocks);
  const team = image('factory/team-03');
  const floor = image('factory/04');
  const detail = image('factory/03');
  const hall = image('factory/02');
  const updated = new Date(page.modified).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <>
      {/* 1 — Title over a photo that opens like a shutter. */}
      {intro ? (
        <section className="relative isolate overflow-hidden px-5 pt-32 pb-16 sm:px-8 lg:px-12 lg:pt-40 lg:pb-24">
          <span
            aria-hidden="true"
            className="bg-impact absolute -top-10 left-[46%] -z-10 hidden h-[34rem] w-2.5 rotate-[28deg] lg:block"
          />
          <div className="mx-auto grid max-w-[1600px] items-end gap-10 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-7">
              <p className="eyebrow text-ink-300">{t('eyebrow')}</p>
              <h1 className="display text-[clamp(3.5rem,8vw,9rem)] leading-[0.88]">
                {intro.title}
              </h1>
            </div>
            <div className="relative aspect-[4/5] overflow-hidden motion-safe:animate-[shutter_1100ms_var(--ease-out-quart)_200ms_both] lg:col-span-5">
              <Image
                src={team.src}
                alt={pick(team.alt, locale)}
                fill
                priority
                sizes="(min-width: 1024px) 40vw, 100vw"
                className="object-cover"
              />
            </div>
          </div>
        </section>
      ) : null}

      {/* 2 — The story: sticky title, the first paragraph lights up word by word. */}
      {story ? (
        <section
          aria-labelledby="about-story"
          className="border-ink-700 border-t px-5 py-20 sm:px-8 lg:px-12 lg:py-32"
        >
          <div className="mx-auto grid max-w-[1600px] gap-12 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <div className="space-y-4 lg:sticky lg:top-32">
                <p
                  aria-hidden="true"
                  className="display text-[8rem] leading-none text-transparent [-webkit-text-stroke:1.5px_var(--color-ink-600)]"
                >
                  01
                </p>
                <h2 id="about-story" className="display text-6xl sm:text-7xl">
                  {story.title}
                </h2>
              </div>
            </div>
            <div className="space-y-14 lg:col-span-8">
              {story.paragraphs[0] ? (
                <ManifestoReveal>
                  <p className="text-ink-200 text-2xl leading-snug font-medium sm:text-3xl lg:text-[2.6rem] lg:leading-[1.2]">
                    <Emphasis text={story.paragraphs[0]} words />
                  </p>
                </ManifestoReveal>
              ) : null}
              <div className="grid items-start gap-8 sm:grid-cols-5">
                <div className="relative aspect-[3/4] overflow-hidden sm:col-span-2" data-parallax>
                  <Image
                    src={detail.src}
                    alt={pick(detail.alt, locale)}
                    fill
                    sizes="(min-width: 1024px) 25vw, 40vw"
                    className="object-cover"
                  />
                </div>
                <div className="space-y-6 sm:col-span-3">
                  {story.paragraphs.slice(1).map((paragraph) => (
                    <p key={paragraph} data-reveal className="text-ink-200 text-lg leading-relaxed">
                      <Emphasis text={paragraph} />
                    </p>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {/* 3 — The figures, on a light band. */}
      {leaders ? (
        <section
          aria-labelledby="about-leaders"
          className="bg-bone text-ink-950 px-5 py-20 sm:px-8 lg:px-12 lg:py-28"
        >
          <div className="mx-auto max-w-[1600px] space-y-14">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div className="space-y-4">
                {leaders.kicker ? <p className="eyebrow text-ink-600">{leaders.kicker}</p> : null}
                <h2 id="about-leaders" className="display text-6xl sm:text-8xl">
                  {leaders.title}
                </h2>
              </div>
              <p className="text-ink-600 max-w-xs text-sm">{t('figuresNote')}</p>
            </div>
            <dl className="border-ink-950/15 grid border-t sm:grid-cols-2 lg:grid-cols-4">
              {leaders.counters.map((c, i) => (
                <div
                  key={c.label}
                  className="border-ink-950/15 flex flex-col-reverse gap-2 border-b py-8 sm:border-r sm:px-6 sm:first:pl-0 lg:border-b-0"
                >
                  <dt className="text-ink-600 text-sm font-medium tracking-[0.18em] uppercase">
                    <span className="text-accent mr-2 font-mono">0{i + 1}</span>
                    {c.label}
                  </dt>
                  <dd className="display text-7xl lg:text-8xl">
                    <CountUp value={c.value} group />
                    {c.suffix}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      ) : null}

      {/* 4 — The facility, over a full-bleed photo. */}
      {facility ? (
        <section aria-labelledby="about-facility" className="relative isolate overflow-hidden">
          <div className="absolute inset-0 -z-10" data-parallax>
            <Image
              src={floor.src}
              alt={pick(floor.alt, locale)}
              fill
              sizes="100vw"
              className="object-cover"
            />
          </div>
          <div className="from-ink-950 via-ink-950/85 to-ink-950/20 absolute inset-0 -z-10 bg-gradient-to-r" />
          <div className="mx-auto grid min-h-[90svh] max-w-[1600px] items-end px-5 py-20 sm:px-8 lg:grid-cols-12 lg:px-12 lg:py-28">
            <div className="space-y-6 lg:col-span-6" data-reveal>
              <p aria-hidden="true" className="display text-impact text-2xl tracking-[0.2em]">
                03
              </p>
              <h2 id="about-facility" className="display text-6xl sm:text-8xl">
                {facility.title}
              </h2>
              {facility.paragraphs.map((paragraph) => (
                <p key={paragraph} className="text-ink-200 text-lg leading-relaxed">
                  <Emphasis text={paragraph} />
                </p>
              ))}
            </div>
            <div className="relative mt-12 hidden aspect-[4/3] overflow-hidden lg:col-span-4 lg:col-start-9 lg:mt-0 lg:block">
              <Image
                src={hall.src}
                alt={pick(hall.alt, locale)}
                fill
                sizes="30vw"
                className="object-cover"
              />
            </div>
          </div>
        </section>
      ) : null}

      <p className="text-ink-300 mx-auto max-w-[1600px] px-5 py-8 text-sm sm:px-8 lg:px-12">
        {t('source', { date: updated })}{' '}
        <a
          href={page.source}
          className="hover:text-ink-50 inline-flex items-center gap-1 underline underline-offset-4"
        >
          onyxarmor.com/about-us
          <ArrowUpRight aria-hidden="true" className="size-3.5" />
        </a>
      </p>
    </>
  );
}
