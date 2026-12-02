'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { REDUCED_MOTION_QUERY, resolveMotion } from '@/lib/motion/preference';
import { cn } from '@/lib/cn';
import { chooseVestTier, type VestTier } from './parts';
import type { VestScene } from './webgl/vest-scene';

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

/** Reads the device capabilities that decide the renderer. Browser-only. */
function detectTier(): VestTier {
  const probe = document.createElement('canvas');
  const gl = probe.getContext('webgl2');
  gl?.getExtension('WEBGL_lose_context')?.loseContext();
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return chooseVestTier({
    webgl2: Boolean(gl),
    reducedMotion:
      resolveMotion({
        prefersReduced: matchMedia(REDUCED_MOTION_QUERY).matches,
        search: location.search,
      }) === 'reduce',
    saveData: Boolean(connection?.saveData),
    override: new URLSearchParams(location.search).get('vest'),
  });
}

/**
 * The 3D vest stage (F15). The poster (a still render of the same vest) is the first paint and
 * the fallback for devices that should not run WebGL; on capable devices three.js is downloaded
 * after the page is idle, the scene compiles, and the canvas fades in over the poster.
 *
 * - `hero`: the vest turns toward the pointer and with the scroll (OTTO-style object stage).
 * - `assembly`: the parent drives it through `onScene` (scroll-built vest on the warranty page).
 */
export function VestStage3D({
  mode,
  poster,
  anchorX = 0.5,
  className,
  onScene,
  priority = false,
}: {
  mode: 'hero' | 'assembly';
  poster: { src: string; alt: string };
  anchorX?: number;
  className?: string;
  onScene?: (scene: VestScene | null) => void;
  priority?: boolean;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  const [tier, setTier] = useState<VestTier>('poster');
  const onSceneRef = useRef(onScene);
  useEffect(() => {
    onSceneRef.current = onScene;
  }, [onScene]);

  useEffect(() => {
    const el = wrap.current;
    const cv = canvas.current;
    if (!el || !cv) return;
    const chosen = detectTier();
    setTier(chosen);
    if (chosen !== 'webgl') return;

    let scene: VestScene | null = null;
    let cancelled = false;
    const cleanups: (() => void)[] = [];

    const start = async () => {
      const { createVestScene } = await import('./webgl/vest-scene');
      if (cancelled) return;
      try {
        scene = await createVestScene({
          canvas: cv,
          modelUrl: `${basePath}/models/onyx-vest.glb`,
          mobile: matchMedia('(pointer: coarse)').matches,
          assembled: mode === 'hero',
          anchorX,
          onReady: () => setReady(true),
          onFail: () => setReady(false),
        });
      } catch {
        setReady(false);
        return;
      }
      if (cancelled) {
        scene.dispose();
        return;
      }
      const s = scene;
      onSceneRef.current?.(s);

      const ro = new ResizeObserver(() => s.resize());
      ro.observe(el);
      const io = new IntersectionObserver(([entry]) => s.setActive(Boolean(entry?.isIntersecting)));
      io.observe(el);
      const onVisibility = () => s.setActive(document.visibilityState === 'visible');
      document.addEventListener('visibilitychange', onVisibility);
      cleanups.push(() => {
        ro.disconnect();
        io.disconnect();
        document.removeEventListener('visibilitychange', onVisibility);
      });

      if (mode === 'hero') {
        const area = el.closest('section') ?? el;
        const onMove = (e: PointerEvent) => {
          const r = area.getBoundingClientRect();
          s.setPointer(
            ((e.clientX - r.left) / r.width) * 2 - 1,
            -(((e.clientY - r.top) / r.height) * 2 - 1),
          );
        };
        const onLeave = () => s.setPointer(0, 0);
        const onScroll = () => s.setTurn(Math.min(window.scrollY / window.innerHeight, 1.5) * 0.9);
        area.addEventListener('pointermove', onMove as EventListener, { passive: true });
        area.addEventListener('pointerleave', onLeave);
        window.addEventListener('scroll', onScroll, { passive: true });
        cleanups.push(() => {
          area.removeEventListener('pointermove', onMove as EventListener);
          area.removeEventListener('pointerleave', onLeave);
          window.removeEventListener('scroll', onScroll);
        });
      }
    };

    // Wait for an idle moment so the 3D never competes with the first paint.
    const hasIdle = typeof window.requestIdleCallback === 'function';
    const idle = hasIdle
      ? window.requestIdleCallback(() => void start(), { timeout: 2000 })
      : globalThis.setTimeout(() => void start(), 600);
    return () => {
      cancelled = true;
      if (hasIdle) window.cancelIdleCallback(idle as number);
      else globalThis.clearTimeout(idle);
      cleanups.forEach((fn) => fn());
      onSceneRef.current?.(null);
      scene?.dispose();
    };
  }, [mode, anchorX]);

  return (
    <div
      ref={wrap}
      className={cn('relative', className)}
      data-vest-renderer={ready ? 'webgl' : 'poster'}
      data-vest-tier={tier}
    >
      <Image
        src={`${basePath}${poster.src}`}
        alt={poster.alt}
        fill
        unoptimized
        priority={priority}
        sizes="60vw"
        className={cn(
          'object-contain transition-opacity duration-700',
          ready ? 'opacity-0' : 'opacity-100',
        )}
      />
      <canvas
        ref={canvas}
        aria-hidden="true"
        className={cn(
          'absolute inset-0 size-full transition-opacity duration-700',
          ready ? 'opacity-100' : 'opacity-0',
        )}
      />
    </div>
  );
}
