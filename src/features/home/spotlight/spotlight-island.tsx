'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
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

/**
 * Client island over the server-rendered hero photo: picks a renderer for this device and feeds
 * it the pointer. Renders nothing until mounted, so the static photo is the first paint (LCP)
 * and stays as-is under reduced motion.
 */
export function SpotlightIsland({ image }: { image: SpotlightRendererProps['image'] }) {
  const stage = useRef<HTMLDivElement>(null);
  const [tier, setTier] = useState<SpotlightTier>('none');
  const [source, setSource] = useState<SpotlightSource | null>(null);

  useEffect(() => {
    const el = stage.current;
    const area = el?.closest('section');
    if (!el || !area) return;
    setTier(detectTier());
    setSource(createPointerSource(el, area));
  }, []);

  const renderer = useMemo(() => {
    if (!source || tier === 'none') return null;
    // The WebGL renderer joins in T4.3; until then every capable tier uses the CSS renderer.
    return <CssSpotlight image={image} source={source} />;
  }, [image, source, tier]);

  return (
    <div ref={stage} className="absolute inset-0" data-spotlight={tier}>
      {renderer}
    </div>
  );
}
