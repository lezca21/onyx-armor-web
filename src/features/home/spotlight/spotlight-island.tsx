'use client';

import { useCallback, useEffect, useRef, useState, type ComponentType } from 'react';
import { REDUCED_MOTION_QUERY, resolveMotion } from '@/lib/motion/preference';
import type { SpotlightRendererProps, SpotlightSource } from './contract';
import { CssSpotlight } from './css-spotlight';
import { createPointerSource } from './pointer-source';
import { chooseSpotlightTier, type SpotlightTier } from './tier';

/** Reads the device capabilities that decide the renderer. Browser-only. */
function detectTier(): SpotlightTier {
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl2');
  gl?.getExtension('WEBGL_lose_context')?.loseContext(); // release the probe context at once
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return chooseSpotlightTier({
    webgl2: Boolean(gl),
    finePointer: matchMedia('(pointer: fine)').matches,
    reducedMotion:
      resolveMotion({
        prefersReduced: matchMedia(REDUCED_MOTION_QUERY).matches,
        search: location.search,
      }) === 'reduce',
    saveData: Boolean(connection?.saveData),
    override: new URLSearchParams(location.search).get('spotlight'),
  });
}

type Renderer = ComponentType<SpotlightRendererProps>;

/**
 * Client island over the server-rendered hero photo. The static photo is the first paint (LCP);
 * the CSS renderer starts after mount; on capable devices the WebGL renderer is downloaded only
 * after the first pointer movement, compiled, and cross-faded in. If WebGL fails or loses its
 * context, the CSS renderer simply stays.
 */
export function SpotlightIsland({ image }: { image: SpotlightRendererProps['image'] }) {
  const stage = useRef<HTMLDivElement>(null);
  const [tier, setTier] = useState<SpotlightTier>('none');
  const [source, setSource] = useState<SpotlightSource | null>(null);
  const [Webgl, setWebgl] = useState<Renderer | null>(null);
  const [webglReady, setWebglReady] = useState(false);

  useEffect(() => {
    const el = stage.current;
    const area = el?.closest('section');
    if (!el || !area) return;
    const chosen = detectTier();
    setTier(chosen);
    setSource(createPointerSource(el, area));
    if (chosen !== 'webgl') return;

    const load = () => {
      area.removeEventListener('pointermove', load);
      void import('./webgl/webgl-spotlight').then((m) => setWebgl(() => m.default));
    };
    area.addEventListener('pointermove', load, { passive: true });
    return () => area.removeEventListener('pointermove', load);
  }, []);

  const onWebglReady = useCallback(() => setWebglReady(true), []);
  const onWebglFail = useCallback(() => {
    setWebgl(null);
    setWebglReady(false);
  }, []);

  const showCss = source && tier !== 'none' && !webglReady;
  return (
    <div
      ref={stage}
      className="absolute inset-0"
      data-spotlight={tier}
      data-renderer={webglReady ? 'webgl' : showCss ? 'css' : 'none'}
    >
      {showCss ? <CssSpotlight image={image} source={source} /> : null}
      {source && Webgl ? (
        <Webgl image={image} source={source} onReady={onWebglReady} onFail={onWebglFail} />
      ) : null}
    </div>
  );
}
