import Image from 'next/image';
import { getTranslations } from 'next-intl/server';
import { InfoBlock, PageIntro } from '@/components/ui/page-intro';
import { image } from '@/content/images';
import type { Company } from '@/domain/company';
import { pick, type Locale } from '@/domain/localized';
import { Factory } from '@/features/home/factory';
import { cn } from '@/lib/cn';

const COLLAGE = [
  { id: 'factory/04', className: 'col-span-2 aspect-[16/9]' },
  { id: 'factory/team-02', className: 'row-span-2 aspect-[2/3] lg:aspect-auto' },
  { id: 'factory/03', className: 'aspect-[4/3]' },
  { id: 'factory/team-01', className: 'aspect-[4/3]' },
];

/** About (T11.1): milestones from confirmed company facts and a factory photo collage. */
export async function AboutContent({ company, locale }: { company: Company; locale: Locale }) {
  const t = await getTranslations('About');
  const photo = image('factory/team-03');
  const fact = (id: string) => {
    const found = company.facts.find((f) => f.id === id && f.confirmed);
    return found ? pick(found.value, locale) : undefined;
  };
  const milestones = [
    { year: fact('founded'), label: t('timeline.founded') },
    { year: fact('facility'), label: t('timeline.facility') },
    { year: fact('iso-since'), label: t('timeline.iso') },
  ].filter((m): m is { year: string; label: string } => Boolean(m.year));

  return (
    <>
      <PageIntro
        eyebrow={t('eyebrow')}
        title={t('title')}
        lead={t('lead')}
        photo={{ src: photo.src, alt: pick(photo.alt, locale) }}
      />
      <InfoBlock id="milestones" index={t('timelineIndex')}>
        <ol className="divide-ink-700 border-ink-700 divide-y border-y">
          {milestones.map((m) => (
            <li
              key={m.label}
              data-reveal
              className="grid gap-2 py-8 sm:grid-cols-[1fr_2fr] sm:items-baseline"
            >
              <p className="display text-6xl sm:text-8xl">{m.year}</p>
              <p className="text-ink-200 text-xl">{m.label}</p>
            </li>
          ))}
        </ol>
      </InfoBlock>
      <InfoBlock id="process" index={t('processIndex')} title={t('processTitle')}>
        <p className="text-ink-200 max-w-2xl text-lg">{t('processBody')}</p>
        <div className="grid grid-cols-2 gap-3 lg:gap-4">
          {COLLAGE.map((item) => {
            const img = image(item.id);
            return (
              <div
                key={item.id}
                data-parallax
                className={cn('bg-ink-800 relative overflow-hidden', item.className)}
              >
                <Image
                  src={img.src}
                  alt={pick(img.alt, locale)}
                  fill
                  sizes="(min-width: 1024px) 33vw, 50vw"
                  className="object-cover"
                />
              </div>
            );
          })}
        </div>
      </InfoBlock>
      <Factory company={company} locale={locale} deferred={false} />
    </>
  );
}
