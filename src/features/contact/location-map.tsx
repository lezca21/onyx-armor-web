'use client';

import { useState } from 'react';
import { ArrowUpRight, MapPin } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import type { ContactDetails } from '@/domain/contact-message';

/**
 * Location (F15). A navy map preview with the Onyx pin; Google Maps loads in place only when the
 * visitor asks for it, so no Google cookies are set before that (privacy statement).
 * The embed is tinted to the brand navy with a CSS filter.
 */
export function LocationMap({ contact }: { contact: ContactDetails }) {
  const t = useTranslations('Contact');
  const [loaded, setLoaded] = useState(false);

  return (
    <div className="border-ink-700 bg-ink-900 rounded-card relative isolate h-[22rem] overflow-hidden border sm:h-[26rem]">
      {loaded ? (
        <iframe
          src={contact.maps.embed}
          title={t('mapFrame', { address: contact.address.full })}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="absolute inset-0 size-full border-0 [filter:invert(0.92)_hue-rotate(185deg)_saturate(0.7)_brightness(0.95)]"
        />
      ) : (
        <>
          {/* Blueprint grid + a few "streets", purely decorative. */}
          <div
            aria-hidden="true"
            className="absolute inset-0 [background-image:linear-gradient(var(--color-ink-700)_1px,transparent_1px),linear-gradient(90deg,var(--color-ink-700)_1px,transparent_1px)] [background-size:48px_48px] opacity-60"
          />
          <svg
            aria-hidden="true"
            className="text-ink-600 absolute inset-0 size-full"
            preserveAspectRatio="none"
            viewBox="0 0 100 100"
          >
            <path
              d="M0 62 L100 48 M18 0 L30 100 M0 22 L100 30 M64 0 L58 100 M0 86 L100 78"
              stroke="currentColor"
              strokeWidth="0.8"
              fill="none"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          <div className="absolute top-[46%] left-[58%] -translate-x-1/2 -translate-y-full">
            <span className="bg-impact/30 absolute -bottom-3 left-1/2 size-10 -translate-x-1/2 rounded-full motion-safe:animate-ping" />
            <MapPin aria-hidden="true" className="text-impact relative size-12 drop-shadow-lg" />
          </div>
          <div className="absolute inset-x-5 bottom-5 flex flex-wrap items-end justify-between gap-4 sm:inset-x-8 sm:bottom-8">
            <div className="bg-ink-950/90 border-ink-700 max-w-sm rounded-sm border p-4 backdrop-blur">
              <p className="eyebrow text-ink-300">{t('mapPreview')}</p>
              <p className="mt-2 text-lg font-medium">{contact.address.street}</p>
              <p className="text-ink-200">{contact.address.locality}</p>
            </div>
            <div className="flex flex-col items-end gap-2">
              <Button variant="inverse" onClick={() => setLoaded(true)}>
                {t('showMap')}
              </Button>
              <p className="text-ink-200 bg-ink-950/80 max-w-xs rounded-sm px-2 py-1 text-right text-xs">
                {t('mapNote')}
              </p>
            </div>
          </div>
        </>
      )}
      <a
        href={contact.maps.link}
        target="_blank"
        rel="noreferrer"
        className="bg-ink-950/90 hover:bg-ink-50 hover:text-ink-950 absolute top-4 right-4 inline-flex min-h-11 items-center gap-1.5 rounded-sm px-3 text-sm font-medium transition-colors"
      >
        {t('directions')}
        <ArrowUpRight aria-hidden="true" className="size-4" />
      </a>
    </div>
  );
}
