'use client';

import Image from 'next/image';
import { useRef } from 'react';
import { gsap, useGSAP } from '@/lib/motion/gsap';
import { lightRadius, type SpotlightRendererProps } from './contract';

/**
 * CSS flashlight (T4.2): the photo underneath is dimmed by a static backdrop filter, and a
 * circular window shows the same photo fully lit. The window and its inner photo move in
 * opposite directions with transforms only, so each frame is compositor work (no repaint).
 */
export function CssSpotlight({ image, source, onReady }: SpotlightRendererProps) {
  const stage = useRef<HTMLDivElement>(null);
  const shade = useRef<HTMLDivElement>(null);
  const lens = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = stage.current;
      if (!el || !lens.current || !inner.current || !shade.current) return;

      let radius = 0;
      const layout = () => {
        radius = lightRadius(el.clientWidth, el.clientHeight);
        gsap.set(lens.current, { width: radius * 2, height: radius * 2 });
        gsap.set(inner.current, { width: el.clientWidth, height: el.clientHeight });
      };
      layout();
      const resize = new ResizeObserver(layout);
      resize.observe(el);

      const tween = { duration: 0.7, ease: 'power3.out' };
      const lensX = gsap.quickTo(lens.current, 'x', tween);
      const lensY = gsap.quickTo(lens.current, 'y', tween);
      const innerX = gsap.quickTo(inner.current, 'x', tween);
      const innerY = gsap.quickTo(inner.current, 'y', tween);

      const unsubscribe = source.subscribe(({ x, y }) => {
        lensX(x - radius);
        lensY(y - radius);
        innerX(radius - x);
        innerY(radius - y);
      });

      gsap.fromTo(
        [shade.current, lens.current],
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
        className="invisible absolute inset-0 bg-black/70 backdrop-brightness-50 backdrop-grayscale-[0.7]"
      />
      <div
        ref={lens}
        className="invisible absolute top-0 left-0 overflow-hidden rounded-full [mask-image:radial-gradient(closest-side,#000_45%,transparent)] will-change-transform"
      >
        <div ref={inner} className="absolute top-0 left-0 will-change-transform">
          <Image
            src={image.src}
            alt=""
            fill
            sizes={image.sizes}
            className="object-cover"
            style={{ objectPosition: image.objectPosition }}
          />
        </div>
      </div>
    </div>
  );
}
