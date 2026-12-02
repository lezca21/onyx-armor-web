import Image from 'next/image';
import type { Metadata } from 'next';
import { Mail, MapPin, Phone } from 'lucide-react';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { company } from '@/content/company';
import { image } from '@/content/images';
import { telHref } from '@/domain/company';
import { pick, type Locale } from '@/domain/localized';
import { ContactForm } from '@/features/contact/contact-form';
import { PageTransition } from '@/lib/motion/page-transition';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Contact' });
  return { title: `${t('eyebrow')} — Onyx Armor` };
}

/** Contact (T6.5): three ways to reach Onyx, the factory photo and a demo form. */
export default async function ContactPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  setRequestLocale(raw);
  const locale = raw as Locale;
  const t = await getTranslations('Contact');
  const photo = image('factory/06');
  const { address } = company;
  const addressLine = `${address.street}, ${address.city}, ${address.region} ${address.postalCode}`;
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${company.name}, ${addressLine}`,
  )}`;

  const cards = [
    {
      icon: Phone,
      label: t('call'),
      value: company.phone.display,
      href: telHref(company),
      external: false,
    },
    {
      icon: Mail,
      label: t('write'),
      value: company.email,
      href: `mailto:${company.email}`,
      external: false,
    },
    { icon: MapPin, label: t('visit'), value: addressLine, href: mapsUrl, external: true },
  ];

  return (
    <PageTransition>
      <main id="main" tabIndex={-1}>
        <div className="grid lg:grid-cols-2">
          <div className="relative min-h-[50svh] lg:sticky lg:top-0 lg:h-svh">
            <Image
              src={photo.src}
              alt={pick(photo.alt, locale)}
              fill
              loading="eager"
              fetchPriority="high"
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
          <div className="space-y-14 px-5 pt-24 pb-24 sm:px-8 lg:px-12 lg:pt-36">
            <div className="space-y-5">
              <p className="eyebrow text-ink-300 font-mono">{t('eyebrow')}</p>
              <h1 className="display text-6xl sm:text-8xl">{t('title')}</h1>
              <p className="text-ink-200 max-w-lg text-lg">{t('lead')}</p>
            </div>
            <ul className="divide-ink-700 border-ink-700 divide-y border-y">
              {cards.map(({ icon: Icon, label, value, href, external }) => (
                <li key={label}>
                  <a
                    href={href}
                    {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
                    className="group flex items-center gap-5 py-6"
                  >
                    <span className="border-ink-50/40 group-hover:bg-ink-50 group-hover:text-ink-950 grid size-14 shrink-0 place-items-center rounded-full border transition-colors">
                      <Icon aria-hidden="true" className="size-5" />
                    </span>
                    <span>
                      <span className="eyebrow text-ink-300 block font-mono">{label}</span>
                      <span
                        className={`display block text-2xl sm:text-3xl ${value.includes('@') ? 'normal-case' : ''}`}
                      >
                        {value}
                      </span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
            <ContactForm />
          </div>
        </div>
      </main>
    </PageTransition>
  );
}
