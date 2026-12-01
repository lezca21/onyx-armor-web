import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { buttonVariants } from '@/components/ui/button';
import { image } from '@/content/images';
import type { Locale } from '@/domain/localized';
import { pick } from '@/domain/localized';
import { Link } from '@/i18n/navigation';
import { SpotlightIsland } from './spotlight/spotlight-island';

const PHOTO_SIZES = '(min-width: 1024px) 45vw, 100vw';
const PHOTO_POSITION = '50% 22%';

/**
 * Home hero (T4.1): states in five seconds what Onyx sells, for whom and with what
 * certification (benchmark), on the OTTO/Vonder stage: a giant wordmark and the officer photo.
 * The photo is the LCP element; the flashlight effect (T4.2/T4.3) layers on top of it.
 */
export async function Hero({ locale }: { locale: Locale }) {
  const t = await getTranslations('Hero');
  const photo = image('hero/officer-carrier');

  return (
    <section
      aria-labelledby="hero-title"
      className="bg-ink-950 relative isolate grid min-h-dvh overflow-hidden lg:grid-cols-[1.1fr_0.9fr]"
    >
      {/* Giant wordmark behind the content (decorative, Vonder-style). */}
      <p
        aria-hidden="true"
        className="display text-ink-50/[0.06] pointer-events-none absolute inset-x-0 bottom-[-0.12em] z-0 text-center text-[26vw] leading-none whitespace-nowrap select-none lg:text-[19vw]"
      >
        Onyx Armor
      </p>

      <div className="relative order-2 flex flex-col justify-start gap-6 px-5 pt-2 pb-16 sm:px-8 lg:order-1 lg:justify-end lg:px-12 lg:pt-32 lg:pb-24">
        <div className="flex max-w-2xl flex-col gap-4 sm:gap-6">
          <p className="eyebrow text-ink-300">{t('eyebrow')}</p>
          <h1 id="hero-title" className="display text-4xl text-balance sm:text-6xl xl:text-7xl">
            {t('title')}
          </h1>
          <p className="text-ink-300 max-w-xl text-base sm:text-lg">{t('body')}</p>
          <div className="flex flex-wrap gap-3">
            <Link href="/quote/" className={buttonVariants({ size: 'lg' })}>
              {t('quote')}
            </Link>
            <Link href="/patrol/" className={buttonVariants({ variant: 'secondary', size: 'lg' })}>
              {t('find')}
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
        </div>
      </div>

      <div className="relative order-1 h-[36svh] w-full sm:h-[48svh] lg:order-2 lg:h-auto">
        <Image
          src={photo.src}
          alt={pick(photo.alt, locale)}
          fill
          loading="eager"
          fetchPriority="high"
          sizes={PHOTO_SIZES}
          className="object-cover"
          style={{ objectPosition: PHOTO_POSITION }}
        />
        <SpotlightIsland
          image={{ src: photo.src, sizes: PHOTO_SIZES, objectPosition: PHOTO_POSITION }}
        />
        {/* Blend the photo into the onyx stage. */}
        <div
          aria-hidden="true"
          className="from-ink-950 absolute inset-0 bg-gradient-to-t via-transparent to-transparent lg:bg-gradient-to-r"
        />
      </div>
    </section>
  );
}
