import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import type { Locale } from '@/domain/localized';
import { pick } from '@/domain/localized';
import type { Product, Profession } from '@/domain/product';
import { image } from '@/content/images';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/cn';

/** Campaign photo per profession (Onyx photos; concealable uses a fitting shot). */
const PHOTO: Record<Profession, string> = {
  patrol: 'professions/patrol',
  concealable: 'editorial/model-07',
  'fire-ems': 'professions/fire-ems',
  tactical: 'professions/tactical',
  k9: 'professions/k9',
};

export interface ProfessionBlock {
  profession: Profession;
  products: Product[];
}

/**
 * 02 · Professions as full-bleed campaign blocks (Thebe Magugu): the first one spans the whole
 * width, the rest sit side by side, each with a small caption and the model names. Each block
 * is one link to its profession page (1 click towards the 3-click quote path).
 */
export async function ProfessionsEditorial({
  blocks,
  locale,
}: {
  blocks: ProfessionBlock[];
  locale: Locale;
}) {
  const [t, tp] = await Promise.all([getTranslations('Editorial'), getTranslations('Professions')]);

  return (
    <section aria-labelledby="editorial-title" className="deferred-section bg-ink-950 text-ink-50">
      <div className="flex flex-wrap items-end justify-between gap-4 px-5 pb-8 sm:px-8 lg:px-12">
        <h2 id="editorial-title" className="display text-4xl sm:text-6xl">
          {t('title')}
        </h2>
        <p className="eyebrow text-ink-300 font-mono">{t('index')}</p>
      </div>
      <ul className="grid gap-1 md:grid-cols-2">
        {blocks.map(({ profession, products }, index) => {
          const photo = image(PHOTO[profession]);
          const first = index === 0;
          return (
            <li key={profession} className={cn(first && 'md:col-span-2')}>
              <Link
                href={`/${profession}/`}
                className="group relative block overflow-hidden focus-visible:outline-offset-[-4px]"
              >
                <div
                  className={cn(
                    'relative overflow-hidden',
                    first ? 'h-[70svh] md:h-[92svh]' : 'h-[60svh] md:h-[80svh]',
                  )}
                >
                  <Image
                    src={photo.src}
                    alt={pick(photo.alt, locale)}
                    fill
                    sizes={first ? '100vw' : '(min-width: 768px) 50vw, 100vw'}
                    className="object-cover transition-transform duration-[1.2s] ease-(--ease-out-quart) group-hover:scale-[1.04] motion-reduce:transition-none"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent"
                  />
                </div>
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 sm:p-8 lg:p-12">
                  <div>
                    <p className="eyebrow text-ink-200 font-mono">
                      {String(index + 1).padStart(2, '0')} —{' '}
                      {t('count', { count: products.length })}
                    </p>
                    <h3
                      className={cn(
                        'display mt-2',
                        first ? 'text-6xl sm:text-8xl lg:text-[10rem]' : 'text-4xl sm:text-7xl',
                      )}
                    >
                      {tp(profession)}
                    </h3>
                    <p className="text-ink-200 mt-2 text-sm">
                      {products.map((p) => p.name).join(' · ')}
                    </p>
                  </div>
                  <span className="border-ink-50/50 group-hover:bg-ink-50 group-hover:text-ink-950 inline-flex size-14 shrink-0 items-center justify-center rounded-full border transition-colors">
                    <ArrowUpRight aria-hidden="true" className="size-6" />
                    <span className="sr-only">{t('shop', { profession: tp(profession) })}</span>
                  </span>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
