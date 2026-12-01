'use client';

import { useRef, type ReactNode } from 'react';
import { motion } from '@/design/tokens';
import { gsap, ScrollTrigger, useGSAP } from './gsap';
import { useMotionPreference } from './motion-provider';
import { REDUCED_MOTION_QUERY, resolveMotion } from './preference';

export type RevealPreset = 'fade-up' | 'fade' | 'stagger';

const FROM: Record<RevealPreset, gsap.TweenVars> = {
  'fade-up': { autoAlpha: 0, y: 40 },
  fade: { autoAlpha: 0 },
  stagger: { autoAlpha: 0, y: 24 },
};

/**
 * Reveals server-rendered children when they scroll into view. The content is always in the
 * HTML (readable without JavaScript and under reduced motion); only transforms and opacity
 * animate (gsap-performance skill). `stagger` animates direct children one after another.
 */
export function Reveal({
  children,
  preset = 'fade-up',
  className,
}: {
  children: ReactNode;
  preset?: RevealPreset;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const preference = useMotionPreference();

  useGSAP(
    () => {
      const root = ref.current;
      // Read the live preference too: the context starts as 'full' until its effect runs, and
      // content must never be hidden, even for one frame, when motion should be reduced.
      const live = resolveMotion({
        prefersReduced: window.matchMedia(REDUCED_MOTION_QUERY).matches,
        search: window.location.search,
      });
      if (!root || preference === 'reduce' || live === 'reduce') return;
      const targets = preset === 'stagger' ? Array.from(root.children) : [root];
      gsap.set(targets, FROM[preset]);
      ScrollTrigger.batch(targets, {
        start: 'top 85%',
        once: true,
        onEnter: (batch) =>
          gsap.to(batch, {
            autoAlpha: 1,
            y: 0,
            duration: motion.duration.slow,
            ease: motion.ease.out,
            stagger: motion.stagger,
            overwrite: true,
          }),
      });
    },
    { scope: ref, dependencies: [preference, preset], revertOnUpdate: true },
  );

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
