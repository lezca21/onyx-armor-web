'use client';

import { useRef } from 'react';
import { gsap, useGSAP } from '@/lib/motion/gsap';
import { useMotionPreference } from '@/lib/motion/motion-provider';
import { shouldAnimate } from '@/lib/motion/should-animate';

/**
 * A figure that counts up when it scrolls into view (Vonder's numeric specs). The final value
 * is in the server HTML, so it reads correctly without JavaScript and under reduced motion.
 */
export function CountUp({
  value,
  from = 0,
  decimals = 0,
  group = false,
}: {
  value: number;
  from?: number;
  decimals?: number;
  /** Thousands separators ("210,000"); off for years. */
  group?: boolean;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const preference = useMotionPreference();
  const format = (n: number) =>
    n.toLocaleString('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
      useGrouping: group,
    });

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || !shouldAnimate(preference)) return;
      const state = { n: from };
      el.textContent = format(from);
      gsap.to(state, {
        n: value,
        duration: 1.6,
        ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 90%', once: true },
        onUpdate: () => {
          el.textContent = format(state.n);
        },
        onComplete: () => {
          el.textContent = format(value);
        },
      });
      return () => {
        el.textContent = format(value);
      };
    },
    { scope: ref, dependencies: [preference, value], revertOnUpdate: true },
  );

  return (
    <span ref={ref} className="tabular-nums">
      {format(value)}
    </span>
  );
}
