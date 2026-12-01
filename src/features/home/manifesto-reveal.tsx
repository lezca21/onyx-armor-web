'use client';

import { useRef, type ReactNode } from 'react';
import { gsap, useGSAP } from '@/lib/motion/gsap';
import { useMotionPreference } from '@/lib/motion/motion-provider';
import { shouldAnimate } from '@/lib/motion/should-animate';

/**
 * Vonder-style manifesto: every `[data-word]` (words and inline photos) lights up in reading
 * order as the paragraph scrolls through the viewport (scrubbed, so scrolling back dims it
 * again). The text is server-rendered at full opacity; nothing is dimmed under reduced motion.
 */
export function ManifestoReveal({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const preference = useMotionPreference();

  useGSAP(
    () => {
      const root = ref.current;
      if (!root || !shouldAnimate(preference)) return;
      const words = root.querySelectorAll('[data-word]');
      gsap.fromTo(
        words,
        { opacity: 0.14 },
        {
          opacity: 1,
          ease: 'none',
          stagger: 0.1,
          scrollTrigger: { trigger: root, start: 'top 80%', end: 'bottom 55%', scrub: 0.6 },
        },
      );
    },
    { scope: ref, dependencies: [preference], revertOnUpdate: true },
  );

  return <div ref={ref}>{children}</div>;
}
