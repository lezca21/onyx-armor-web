import Image from 'next/image';
import { Mail, Phone } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { company } from '@/content/company';
import { image } from '@/content/images';
import { telHref } from '@/domain/company';
import { Link } from '@/i18n/navigation';
import { getServices } from '@/infrastructure/container';
import { BrandMark } from './brand-mark';
import { LEGAL_LINKS, SITE_LINKS, toNavProfessions } from './nav-model';

const SOCIAL_LABEL: Record<(typeof company.socials)[number]['network'], string> = {
  facebook: 'Facebook',
  instagram: 'Instagram',
  linkedin: 'LinkedIn',
  youtube: 'YouTube',
};

/** Site footer: contact, professions, certifications with evidence, socials, proposal notice. */
export async function SiteFooter() {
  const t = await getTranslations('Footer');
  const tp = await getTranslations('Professions');
  const tn = await getTranslations('Nav');
  const professions = toNavProfessions(await getServices().catalog.listProfessions(), (p) => tp(p));
  const { address } = company;

  return (
    <footer className="bg-ink-900 border-ink-700 border-t">
      <div className="mx-auto grid max-w-[1440px] gap-12 px-5 py-16 sm:px-8 md:grid-cols-2 lg:grid-cols-5 lg:px-12">
        <div className="space-y-4">
          <BrandMark />
          <p className="text-ink-300 text-sm">{t('madeIn')}</p>
          <address className="text-ink-300 text-sm not-italic">
            <span className="sr-only">{t('address')}: </span>
            {address.street}
            <br />
            {address.city}, {address.region} {address.postalCode}
          </address>
        </div>

        <div>
          <h2 className="eyebrow text-ink-300 mb-4">{t('contact')}</h2>
          <ul className="space-y-2">
            <li>
              <a href={telHref(company)} className="inline-flex min-h-11 items-center gap-2">
                <Phone aria-hidden="true" className="size-4" />
                {company.phone.display}
              </a>
            </li>
            <li>
              <a
                href={`mailto:${company.email}`}
                className="inline-flex min-h-11 items-center gap-2"
              >
                <Mail aria-hidden="true" className="size-4" />
                {company.email}
              </a>
            </li>
            <li>
              <Link href="/quote/" className="text-accent-text inline-flex min-h-11 items-center">
                {t('quote')}
              </Link>
            </li>
          </ul>
        </div>

        <nav aria-label={t('professions')}>
          <h2 className="eyebrow text-ink-300 mb-4">{t('professions')}</h2>
          <ol className="space-y-2">
            {professions.map((p) => (
              <li key={p.slug}>
                <Link href={`/${p.slug}/`} className="inline-flex min-h-11 items-baseline gap-2">
                  <span className="text-ink-300 font-mono text-xs">{p.index}</span>
                  {p.label}
                </Link>
              </li>
            ))}
          </ol>
        </nav>

        <nav aria-label={t('company')}>
          <h2 className="eyebrow text-ink-300 mb-4">{t('company')}</h2>
          <ul className="space-y-2">
            {SITE_LINKS.map((link) => (
              <li key={link.key}>
                <Link href={link.href} className="inline-flex min-h-11 items-center">
                  {tn(`links.${link.key}`)}
                </Link>
              </li>
            ))}
            {LEGAL_LINKS.map((link) => (
              <li key={link.key}>
                <Link
                  href={link.href}
                  className="text-ink-300 inline-flex min-h-11 items-center text-sm"
                >
                  {t(`legal.${link.key}`)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="eyebrow text-ink-300 mb-4">{t('certifications')}</h2>
          <ul className="flex flex-wrap items-center gap-4">
            {company.certifications.map((c) => {
              const seal = image(c.imageId);
              const img = (
                <Image
                  src={seal.src}
                  alt={`${c.name}: ${c.detail.en}`}
                  width={seal.width}
                  height={seal.height}
                  sizes="64px"
                  className="h-12 w-auto object-contain"
                />
              );
              return (
                <li key={c.id}>
                  {c.href ? (
                    <a href={c.href} target="_blank" rel="noreferrer">
                      {img}
                    </a>
                  ) : (
                    img
                  )}
                </li>
              );
            })}
          </ul>
          <h2 className="eyebrow text-ink-300 mt-8 mb-3">{t('follow')}</h2>
          <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
            {company.socials.map((s) => (
              <li key={s.network}>
                <a
                  href={s.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-11 items-center"
                >
                  {SOCIAL_LABEL[s.network]}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-ink-700 border-t">
        <div className="text-ink-300 mx-auto flex max-w-[1440px] flex-col gap-2 px-5 py-6 text-xs sm:px-8 lg:px-12">
          <p role="note" className="text-ink-50">
            {t('notice')}
          </p>
          <p>{t('rights', { year: new Date().getFullYear() })}</p>
        </div>
      </div>
    </footer>
  );
}
