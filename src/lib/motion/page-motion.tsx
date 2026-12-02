'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from '@/i18n/navigation';
import { motion } from '@/design/tokens';
import { gsap, ScrollTrigger, SplitText } from './gsap';
import { useMotionPreference } from './motion-provider';
import { shouldAnimate } from './should-animate';

/** Vertical drift in percent; the CSS pre-scale (1.16) leaves room for it on both sides. */
const PARALLAX_SHIFT = 7;

/**
 * Site-wide scroll choreography (gsap-scrolltrigger / gsap-plugins skills), applied per route:
 * - `[data-reveal]` blocks rise in as they enter the viewport. Only blocks still below the fold
 *   are hidden first, so nothing on the first screen flashes after hydration.
 * - `[data-parallax]` photos drift inside their frame while scrolling (transform only).
 * - On client-side navigations (not the first load, whose title is the LCP), the page title
 *   rises line by line from a mask (SplitText, after fonts are ready).
 * Everything is reverted on route change and skipped under reduced motion.
 */
export function PageMotion() {
  const pathname = usePathname();
  const preference = useMotionPreference();
  const firstLoad = useRef(true);

  useEffect(() => {
    const isFirst = firstLoad.current;
    firstLoad.current = false;
    if (!shouldAnimate(preference)) return;

    let ctx: gsap.Context | undefined;
    let split: SplitText | undefined;
    let cancelled = false;

    void document.fonts.ready.then(() => {
      if (cancelled) return;
      ctx = gsap.context(() => {
        const fold = window.innerHeight;

        const pending = gsap.utils
          .toArray<HTMLElement>('main [data-reveal]')
          .filter((el) => el.getBoundingClientRect().top > fold * 0.92);
        // Opacity, not visibility: hidden blocks stay focusable for keyboard users (focusing one
        // scrolls it into view, which triggers its reveal).
        gsap.set(pending, { opacity: 0, y: 48 });
        ScrollTrigger.batch(pending, {
          start: 'top 88%',
          once: true,
          onEnter: (batch) =>
            gsap.to(batch, {
              opacity: 1,
              y: 0,
              duration: motion.duration.slow,
              ease: motion.ease.out,
              stagger: motion.stagger,
              overwrite: true,
            }),
        });

        for (const frame of gsap.utils.toArray<HTMLElement>('main [data-parallax]')) {
          const img = frame.querySelector('img');
          if (!img) continue;
          const atTop = frame.getBoundingClientRect().top < fold;
          gsap.fromTo(
            img,
            { yPercent: atTop ? 0 : -PARALLAX_SHIFT },
            {
              yPercent: PARALLAX_SHIFT,
              ease: 'none',
              scrollTrigger: {
                trigger: frame,
                start: atTop ? 'top top' : 'top bottom',
                end: 'bottom top',
                scrub: true,
              },
            },
          );
        }

        const title = document.querySelector<HTMLElement>('main h1');
        if (!isFirst && title) {
          split = SplitText.create(title, { type: 'lines', mask: 'lines', linesClass: 'line' });
          gsap.from(split.lines, {
            yPercent: 110,
            duration: 0.9,
            ease: motion.ease.out,
            stagger: 0.08,
          });
        }
      });
      ScrollTrigger.refresh();
    });

    return () => {
      cancelled = true;
      split?.revert();
      ctx?.revert();
    };
  }, [pathname, preference]);

  return null;
}
