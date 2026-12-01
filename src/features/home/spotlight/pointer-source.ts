'use client';

import { gsap } from '@/lib/motion/gsap';
import type { SpotlightSource, StagePoint } from './contract';
import { driftPosition } from './tier';

/** Resting spot of the light: the chest/badge of the officer in the hero photo. */
const REST = { x: 0.52, y: 0.4 };
const TOUCH_IDLE_MS = 2500;

/**
 * Light position from the pointer over the hero section. With a mouse the light follows the
 * cursor and rests on the vest when it leaves; on touch it follows the finger and drifts on its
 * own while nobody touches (the OTTO effect works on phones too).
 */
export function createPointerSource(stage: HTMLElement, area: HTMLElement): SpotlightSource {
  return {
    subscribe(listener) {
      let lastTouch = 0;
      const toStage = (clientX: number, clientY: number): StagePoint => {
        const r = stage.getBoundingClientRect();
        return { x: clientX - r.left, y: clientY - r.top };
      };
      const rest = () =>
        listener({ x: stage.clientWidth * REST.x, y: stage.clientHeight * REST.y });

      const onMove = (e: PointerEvent) => {
        if (e.pointerType === 'touch') lastTouch = performance.now();
        listener(toStage(e.clientX, e.clientY));
      };
      const onLeave = (e: PointerEvent) => {
        if (e.pointerType !== 'touch') rest();
      };
      const drift = (time: number) => {
        if (matchMedia('(pointer: fine)').matches) return;
        if (performance.now() - lastTouch < TOUCH_IDLE_MS) return;
        const p = driftPosition(time);
        listener({ x: stage.clientWidth * p.x, y: stage.clientHeight * p.y });
      };

      rest();
      area.addEventListener('pointermove', onMove, { passive: true });
      area.addEventListener('pointerdown', onMove, { passive: true });
      area.addEventListener('pointerleave', onLeave);
      gsap.ticker.add(drift);
      return () => {
        area.removeEventListener('pointermove', onMove);
        area.removeEventListener('pointerdown', onMove);
        area.removeEventListener('pointerleave', onLeave);
        gsap.ticker.remove(drift);
      };
    },
  };
}
