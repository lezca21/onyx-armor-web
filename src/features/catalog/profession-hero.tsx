import Image from 'next/image';
import { getTranslations } from 'next-intl/server';
import { Breadcrumbs } from '@/components/ui/breadcrumbs';
import { image } from '@/content/images';
import { PROFESSION_PHOTO } from '@/content/profession-photos';
import { pick, type Locale } from '@/domain/localized';
import type { Profession } from '@/domain/product';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/cn';

/**
 * Profession header (Thebe Magugu campaign block): a full-bleed photo with the profession name
 * set huge across the bottom, its position in the catalog and links to the other professions.
 * The photo is the page's LCP element.
 */
export async function ProfessionHero({
  profession,
  professions,
  carrierCount,
  locale,
}: {
  profession: Profession;
  professions: Profession[];
  carrierCount: number;
  locale: Locale;
}) {
  const [t, tp, ta] = await Promise.all([
    getTranslations('Profession'),
    getTranslations('Professions'),
    getTranslations('A11y'),
  ]);
  const photo = image(PROFESSION_PHOTO[profession]);
  const n = professions.indexOf(profession) + 1;

  return (
    <section
      data-parallax
      aria-labelledby="profession-title"
      className="relative isolate min-h-[78svh] overflow-hidden bg-black lg:min-h-[92svh]"
    >
      <Image
        src={photo.src}
        alt={pick(photo.alt, locale)}
        fill
        loading="eager"
        fetchPriority="high"
        sizes="100vw"
        className="-z-10 object-cover"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-t from-black via-black/30 to-black/50"
      />
      {/* Anchored from a fixed top offset, not from the bottom: when body text reflows as the
          web font arrives, nothing above it moves (CLS). */}
      <div className="space-y-5 px-5 pt-[34svh] pb-8 sm:px-8 lg:px-12 lg:pt-[44svh] lg:pb-12">
        <Breadcrumbs
          label={ta('breadcrumb')}
          items={[{ label: 'Onyx Armor', href: '/' }, { label: tp(profession) }]}
          renderLink={(href, children) => <Link href={href}>{children}</Link>}
        />
        <p className="eyebrow text-ink-200 font-mono">
          {t('index', {
            n: String(n).padStart(2, '0'),
            total: String(professions.length).padStart(2, '0'),
            count: carrierCount,
          })}
        </p>
        <h1
          id="profession-title"
          className="display text-[18vw] leading-[0.82] whitespace-nowrap sm:text-[14vw] lg:text-[11vw]"
        >
          {tp(profession)}
        </h1>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <p className="text-ink-100 max-w-xl text-lg">{t(`lead.${profession}`)}</p>
          {professions.length > 1 ? (
            <nav aria-label={t('others')}>
              <ul className="flex flex-wrap gap-2">
                {professions.map((other, i) => (
                  <li key={other}>
                    <Link
                      href={`/${other}/`}
                      aria-current={other === profession ? 'page' : undefined}
                      className={cn(
                        'inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition-colors',
                        other === profession
                          ? 'bg-ink-50 text-ink-950 border-ink-50'
                          : 'border-ink-50/40 hover:border-ink-50',
                      )}
                    >
                      <span className="font-mono text-xs">{String(i + 1).padStart(2, '0')}</span>
                      {tp(other)}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ) : null}
        </div>
      </div>
    </section>
  );
}
