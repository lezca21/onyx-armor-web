import Image from 'next/image';
import { ArrowDown } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { ButtonArrow, buttonVariants } from '@/components/ui/button';
import { image } from '@/content/images';
import type { Locale } from '@/domain/localized';
import { pick } from '@/domain/localized';
import { Link } from '@/i18n/navigation';
import { SpotlightIsland } from './spotlight/spotlight-island';

const PHOTO_SIZES = '100vw';
const PHOTO_POSITION = '50% 28%';

/**
 * Home hero. OTTO: the whole stage is the photo, kept in the dark, and the flashlight reveals the
 * vest wherever the pointer goes; small technical labels sit in the corners. Vonder: a giant
 * wordmark across the top and a short statement at the bottom. The headline still says what Onyx
 * sells, for whom and with what certification (benchmark). The photo is the LCP element.
 */
export async function Hero({ locale }: { locale: Locale }) {
  const t = await getTranslations('Hero');
  const photo = image('hero/officer-carrier');

  return (
    <section
      aria-labelledby="hero-title"
      className="relative isolate flex h-[100svh] min-h-[620px] flex-col overflow-hidden bg-black"
    >
      <div className="absolute inset-0 -z-10">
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
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-black/70 via-transparent to-black/90"
        />
      </div>

      {/* Vonder: the brand as a giant wordmark (decorative; the logo link is in the header). */}
      <p
        aria-hidden="true"
        className="display text-ink-50 pointer-events-none mt-16 px-3 text-center text-[17.5vw] leading-[0.82] tracking-[-0.02em] whitespace-nowrap select-none"
      >
        Onyx Armor
      </p>

      {/* OTTO: technical labels in the corners. */}
      <dl className="text-ink-300 pointer-events-none mt-4 hidden grid-cols-2 px-5 font-mono text-[0.7rem] tracking-widest uppercase sm:grid sm:px-8 lg:px-12">
        <div>
          <dt className="sr-only">{t('labelStandard')}</dt>
          <dd>{t('cornerLeft')}</dd>
        </div>
        <div className="text-right">
          <dt className="sr-only">{t('labelOrigin')}</dt>
          <dd>{t('cornerRight')}</dd>
        </div>
      </dl>

      <div className="mt-auto grid gap-6 px-5 pb-8 sm:px-8 lg:grid-cols-[1fr_auto] lg:items-end lg:px-12 lg:pb-12">
        <div className="max-w-2xl space-y-3">
          <p className="eyebrow text-ink-300">{t('eyebrow')}</p>
          <h1 id="hero-title" className="display text-3xl text-balance sm:text-4xl lg:text-5xl">
            {t('title')}
          </h1>
          <p className="text-ink-200 hidden max-w-xl sm:block">{t('body')}</p>
        </div>
        {/* One button per row on phones: the row never re-wraps when the display font swaps in (CLS). */}
        <div className="flex flex-col items-start gap-3 sm:flex-row sm:flex-wrap sm:items-center">
          <Link href="/quote/" className={buttonVariants({ size: 'lg' })}>
            {t('quote')}
            <ButtonArrow />
          </Link>
          <Link href="/patrol/" className={buttonVariants({ variant: 'secondary', size: 'lg' })}>
            {t('find')}
          </Link>
          <a
            href="#manifesto"
            className="text-ink-300 hover:text-ink-50 ml-2 hidden min-h-11 items-center gap-2 font-mono text-xs tracking-widest uppercase lg:inline-flex"
          >
            <ArrowDown aria-hidden="true" className="size-4 motion-safe:animate-bounce" />
            {t('scroll')}
          </a>
        </div>
      </div>
    </section>
  );
}
