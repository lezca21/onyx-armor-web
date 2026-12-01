'use client';

import { useRef } from 'react';
import { gsap, useGSAP } from '@/lib/motion/gsap';
import { lightRadius, type SpotlightRendererProps } from './contract';

const SHADE = 'rgba(8, 8, 9, 0.82)';

/**
 * CSS flashlight (T4.2): a dark layer with a soft round hole sits over the photo and follows the
 * pointer. The layer is twice the stage size and painted once (a radial gradient); each frame
 * only moves it with a transform, so the work stays on the compositor. It adds no second copy
 * of the photo: the server-rendered photo underneath stays the page's LCP element.
 */
export function CssSpotlight({ source, onReady }: SpotlightRendererProps) {
  const stage = useRef<HTMLDivElement>(null);
  const shade = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = stage.current;
      const layer = shade.current;
      if (!el || !layer) return;

      let width = 0;
      let height = 0;
      const layout = () => {
        width = el.clientWidth;
        height = el.clientHeight;
        const radius = lightRadius(width, height);
        layer.style.background = `radial-gradient(circle ${radius}px at 50% 50%, transparent 40%, ${SHADE} 100%)`;
        gsap.set(layer, { width: width * 2, height: height * 2, x: -width / 2, y: -height / 2 });
      };
      layout();
      const resize = new ResizeObserver(layout);
      resize.observe(el);

      const tween = { duration: 0.7, ease: 'power3.out' };
      const moveX = gsap.quickTo(layer, 'x', tween);
      const moveY = gsap.quickTo(layer, 'y', tween);
      const unsubscribe = source.subscribe(({ x, y }) => {
        moveX(x - width);
        moveY(y - height);
      });

      gsap.fromTo(
        layer,
        { autoAlpha: 0 },
        { autoAlpha: 1, duration: 1.1, ease: 'power2.out', onComplete: onReady },
      );

      return () => {
        unsubscribe();
        resize.disconnect();
      };
    },
    { scope: stage },
  );

  return (
    <div ref={stage} aria-hidden="true" className="absolute inset-0 overflow-hidden">
      <div
        ref={shade}
        data-spotlight-shade
        className="invisible absolute top-0 left-0 will-change-transform"
      />
    </div>
  );
}
