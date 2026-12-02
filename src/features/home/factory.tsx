import Image from 'next/image';
import { getTranslations } from 'next-intl/server';
import { image } from '@/content/images';
import type { Company } from '@/domain/company';
import type { Locale } from '@/domain/localized';
import { pick } from '@/domain/localized';
import { cn } from '@/lib/cn';

function Photo({
  id,
  locale,
  sizes,
  className,
}: {
  id: string;
  locale: Locale;
  sizes: string;
  className?: string;
}) {
  const photo = image(id);
  return (
    <div data-parallax className={cn('bg-ink-200 relative overflow-hidden', className)}>
      <Image
        src={photo.src}
        alt={pick(photo.alt, locale)}
        fill
        sizes={sizes}
        className="object-cover"
      />
    </div>
  );
}

/**
 * 07 · The Miami factory as an editorial spread (Thebe Magugu): an asymmetric photo collage
 * with the confirmed company facts and the certification logos.
 */
export async function Factory({
  company,
  locale,
  deferred = true,
}: {
  company: Company;
  locale: Locale;
  /** Skip layout until near the viewport (home); off where it sits near the top or is short. */
  deferred?: boolean;
}) {
  const t = await getTranslations('Factory');
  const fact = (id: string) => {
    const found = company.facts.find((f) => f.id === id && f.confirmed);
    return found ? pick(found.value, locale) : '';
  };

  return (
    <section
      aria-labelledby="factory-title"
      className={cn(deferred && 'deferred-section', 'bg-bone text-ink-950 py-20 sm:py-32')}
    >
      <div className="grid gap-4 px-5 sm:px-8 lg:grid-cols-12 lg:gap-6 lg:px-12">
        <Photo
          id="factory/05"
          locale={locale}
          sizes="(min-width: 1024px) 58vw, 100vw"
          className="aspect-[4/3] lg:col-span-7 lg:row-span-2 lg:aspect-auto lg:min-h-[80svh]"
        />
        <div className="flex flex-col justify-end gap-6 py-6 lg:col-span-5 lg:py-0">
          <p className="eyebrow text-ink-600 font-mono">{t('index')}</p>
          <h2 id="factory-title" className="display text-5xl sm:text-7xl">
            {t('title')}
          </h2>
          <p className="text-ink-800 max-w-md text-lg">
            {t('body', {
              founded: fact('founded'),
              facility: fact('facility'),
              iso: fact('iso-since'),
            })}
          </p>
        </div>
        <div className="grid grid-cols-2 gap-4 lg:col-span-5 lg:gap-6">
          <Photo
            id="factory/team-02"
            locale={locale}
            sizes="(min-width: 1024px) 20vw, 50vw"
            className="aspect-[2/3]"
          />
          <Photo
            id="factory/01"
            locale={locale}
            sizes="(min-width: 1024px) 20vw, 50vw"
            className="aspect-[2/3]"
          />
        </div>
      </div>
      <div className="mt-16 px-5 sm:px-8 lg:px-12">
        <h3 className="eyebrow text-ink-600 mb-6 font-mono">{t('certifications')}</h3>
        <ul className="border-ink-950/15 grid border-t sm:grid-cols-2 lg:grid-cols-4">
          {company.certifications.map((cert) => {
            const logo = image(cert.imageId);
            const body = (
              <>
                <span className="relative block h-16 w-24 shrink-0">
                  <Image
                    src={logo.src}
                    alt=""
                    fill
                    sizes="96px"
                    className="object-contain mix-blend-multiply"
                  />
                </span>
                <span>
                  <span className="display block text-2xl">{cert.name}</span>
                  <span className="text-ink-600 text-sm">{pick(cert.detail, locale)}</span>
                </span>
              </>
            );
            return (
              <li key={cert.id} data-reveal className="border-ink-950/15 border-b py-6 pr-4">
                {cert.href ? (
                  <a
                    href={cert.href}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-4 hover:underline"
                  >
                    {body}
                  </a>
                ) : (
                  <div className="flex items-center gap-4">{body}</div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
