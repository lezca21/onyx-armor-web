import Image from 'next/image';
import type { ReactNode } from 'react';

/**
 * Editorial page opening shared by the information pages: index label, a giant title, the lead
 * and an optional full-bleed photo below (Thebe Magugu campaign image). The photo is the LCP.
 */
export function PageIntro({
  eyebrow,
  title,
  lead,
  photo,
  children,
}: {
  eyebrow: string;
  title: string;
  lead?: string;
  photo?: { src: string; alt: string } | undefined;
  children?: ReactNode;
}) {
  return (
    <header className="space-y-0">
      <div className="space-y-6 px-5 pt-28 pb-14 sm:px-8 lg:px-12 lg:pt-40 lg:pb-20">
        <p className="eyebrow text-ink-300 font-mono">{eyebrow}</p>
        <h1 className="display max-w-[16ch] text-6xl sm:text-8xl lg:text-[9rem]">{title}</h1>
        {lead ? <p className="text-ink-200 max-w-2xl text-lg sm:text-xl">{lead}</p> : null}
        {children}
      </div>
      {photo ? (
        <div data-parallax className="relative h-[56svh] overflow-hidden lg:h-[80svh]">
          <Image
            src={photo.src}
            alt={photo.alt}
            fill
            loading="eager"
            fetchPriority="high"
            sizes="100vw"
            className="object-cover"
          />
        </div>
      ) : null}
    </header>
  );
}

/** A numbered band of an information page (index label left, content right on desktop). */
export function InfoBlock({
  id,
  index,
  title,
  tone = 'dark',
  children,
}: {
  id: string;
  index: string;
  title?: string;
  tone?: 'dark' | 'light';
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className={
        tone === 'light'
          ? 'bg-bone text-ink-950 scroll-mt-16 px-5 py-20 sm:px-8 lg:px-12 lg:py-28 xl:scroll-mt-24'
          : 'border-ink-700 scroll-mt-16 border-t px-5 py-20 sm:px-8 lg:px-12 lg:py-28 xl:scroll-mt-24'
      }
    >
      <div className="grid gap-10 lg:grid-cols-[4fr_8fr]">
        <h2
          id={`${id}-title`}
          className={
            tone === 'light' ? 'eyebrow text-ink-600 font-mono' : 'eyebrow text-ink-300 font-mono'
          }
        >
          {index}
        </h2>
        <div data-reveal className="space-y-8">
          {title ? <p className="display text-4xl sm:text-6xl">{title}</p> : null}
          {children}
        </div>
      </div>
    </section>
  );
}
