'use client';

import { Mail, MapPin, MessageCircle, Phone, type LucideIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import type { ContactDetails } from '@/domain/contact-message';
import { cn } from '@/lib/cn';
import { ContactForm } from './contact-form';
import { LocationMap } from './location-map';

/** Area number over each area title ("01 ——"). Decorative: the h3 names the area. */
function AreaLabel({ index }: { index: string }) {
  return (
    <p aria-hidden="true" className="flex items-center gap-3 font-mono text-xs tracking-[0.25em]">
      <span className="text-accent-text">{index}</span>
      <span className="bg-ink-600 h-px w-10" />
    </p>
  );
}

const areaTitle = 'display text-4xl sm:text-5xl';

/**
 * The three contact areas (F15): A. message form, B. official contact information, C. location.
 * Used by the header's contact panel and the /contact page. `idPrefix` keeps ids unique when both
 * are on screen.
 */
export function ContactContent({
  contact,
  idPrefix = 'contact',
  className,
}: {
  contact: ContactDetails;
  idPrefix?: string;
  className?: string;
}) {
  const t = useTranslations('Contact');
  const rows: {
    icon: LucideIcon;
    label: string;
    value: string;
    href: string;
    external?: boolean;
  }[] = [
    { icon: Phone, label: t('call'), value: contact.phone.display, href: contact.phone.href },
    ...(contact.whatsapp
      ? [
          {
            icon: MessageCircle,
            label: t('whatsapp'),
            value: contact.whatsapp.display,
            href: contact.whatsapp.href,
            external: true,
          },
        ]
      : []),
    { icon: Mail, label: t('write'), value: contact.email.display, href: contact.email.href },
    {
      icon: MapPin,
      label: t('visit'),
      value: contact.address.full,
      href: contact.maps.link,
      external: true,
    },
  ];

  return (
    <div className={cn('grid gap-x-16 gap-y-16 lg:grid-cols-12', className)}>
      <section aria-labelledby={`${idPrefix}-form-title`} className="space-y-6 lg:col-span-7">
        <AreaLabel index="01" />
        <ContactForm idPrefix={idPrefix} />
      </section>

      <section
        aria-labelledby={`${idPrefix}-info-title`}
        className="border-ink-700 space-y-6 lg:col-span-5 lg:border-l lg:pl-12"
      >
        <AreaLabel index="02" />
        <h3 id={`${idPrefix}-info-title`} className={areaTitle}>
          {t('infoTitle')}
        </h3>
        <ul className="divide-ink-700 border-ink-700 divide-y border-y">
          {rows.map(({ icon: Icon, label, value, href, external }) => (
            <li key={label}>
              <a
                href={href}
                {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
                className="group flex items-center gap-5 py-5"
              >
                <span className="border-ink-600 group-hover:bg-accent group-hover:border-accent grid size-12 shrink-0 place-items-center rounded-sm border transition-colors">
                  <Icon aria-hidden="true" className="size-5" />
                </span>
                <span className="min-w-0">
                  <span className="text-ink-300 block text-xs font-medium tracking-[0.2em] uppercase">
                    {label}
                  </span>
                  <span className="block text-lg font-medium break-words group-hover:underline sm:text-xl">
                    {value}
                  </span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby={`${idPrefix}-map-title`} className="space-y-6 lg:col-span-12">
        <AreaLabel index="03" />
        <h3 id={`${idPrefix}-map-title`} className={areaTitle}>
          {t('mapTitle')}
        </h3>
        <LocationMap contact={contact} />
      </section>
    </div>
  );
}
