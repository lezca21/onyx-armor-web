'use client';

import Lenis from 'lenis';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { gsap, ScrollTrigger } from './gsap';
import { REDUCED_MOTION_QUERY, resolveMotion, type MotionPreference } from './preference';

const MotionContext = createContext<MotionPreference>('full');

/** Current motion preference ('reduce' disables smooth scroll and decorative animation). */
export function useMotionPreference(): MotionPreference {
  return useContext(MotionContext);
}

/**
 * Owns smooth scrolling for the whole page. Lenis is driven by GSAP's ticker (no second RAF
 * loop) and feeds ScrollTrigger; it is not created at all under reduced motion. ScrollTrigger
 * is refreshed once web fonts have loaded, because text reflow moves every trigger.
 */
export function MotionProvider({ children }: { children: ReactNode }) {
  const [preference, setPreference] = useState<MotionPreference>('full');

  useEffect(() => {
    const media = window.matchMedia(REDUCED_MOTION_QUERY);
    const update = () =>
      setPreference(resolveMotion({ prefersReduced: media.matches, search: location.search }));
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.motion = preference;
    void document.fonts.ready.then(() => ScrollTrigger.refresh());
    if (preference === 'reduce') return;

    const lenis = new Lenis({ autoRaf: false, lerp: 0.1 });
    const raf = (time: number) => lenis.raf(time * 1000);
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    if (process.env.NODE_ENV !== 'production') {
      // Play-test handle: jump to exact scroll positions from the browser console.
      (window as unknown as { __onyx?: unknown }).__onyx = { lenis, ScrollTrigger };
    }
    return () => {
      gsap.ticker.remove(raf);
      lenis.destroy();
    };
  }, [preference]);

  return <MotionContext.Provider value={preference}>{children}</MotionContext.Provider>;
}
