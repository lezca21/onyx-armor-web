import { ArrowRight } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { buttonVariants } from '@/components/ui/button';
import { PageIntro } from '@/components/ui/page-intro';
import { image } from '@/content/images';
import type { Company } from '@/domain/company';
import { pick, type Locale } from '@/domain/localized';
import { Link } from '@/i18n/navigation';

/** For agencies (T11.2): purchasing, sizing sessions, fit guarantee and verifiable protection. */
export async function AgenciesContent({ company, locale }: { company: Company; locale: Locale }) {
  const t = await getTranslations('Agencies');
  const photo = image('professions/law-vehicle');
  const blocks = t.raw('blocks') as { title: string; body: string }[];
  const days = String(company.warranty.fitGuaranteeDays);

  return (
    <>
      <PageIntro
        eyebrow={t('eyebrow')}
        title={t('title')}
        lead={t('lead')}
        photo={{ src: photo.src, alt: pick(photo.alt, locale) }}
      >
        <div className="flex flex-wrap gap-3 pt-2">
          <Link href="/quote/" className={buttonVariants({ size: 'lg' })}>
            {t('cta')}
          </Link>
          <Link href="/contact/" className={buttonVariants({ variant: 'secondary', size: 'lg' })}>
            {t('contact')}
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
      </PageIntro>
      <section aria-label={t('eyebrow')} className="px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
        <ol className="divide-ink-700 border-ink-700 divide-y border-y">
          {blocks.map((block, i) => (
            <li
              key={block.title}
              data-reveal
              className="grid gap-4 py-10 lg:grid-cols-[1fr_5fr_6fr] lg:items-baseline lg:gap-10"
            >
              <p className="text-ink-300 font-mono text-sm">{String(i + 1).padStart(2, '0')}</p>
              <h2 className="display text-4xl sm:text-6xl">{block.title}</h2>
              <p className="text-ink-200 max-w-xl text-lg">{block.body.replace('{days}', days)}</p>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
