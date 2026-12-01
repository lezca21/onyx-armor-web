'use client';

import { useEffect, useRef } from 'react';
import {
  Mesh,
  OrthographicCamera,
  PlaneGeometry,
  SRGBColorSpace,
  Scene,
  ShaderMaterial,
  TextureLoader,
  Vector2,
  WebGLRenderer,
} from 'three';
import imageLoader from '@/lib/image-loader';
import { lightRadius, type SpotlightRendererProps, type StagePoint } from '../contract';
import { fragmentShader, vertexShader } from './shaders';

const EASE = 0.12; // damped lerp per frame toward the pointer
const SETTLE_PX = 0.5;

/**
 * WebGL flashlight (T4.3). Loaded lazily (this module is the only one importing three), renders
 * on demand while the light moves, pauses off-screen and when the tab is hidden, and reports a
 * lost context so the CSS renderer takes over. Rules: .claude/skills/webgl-onyx; shader
 * precompile per https://threejsresources.com/guides/shader-precompile.
 */
export default function WebglSpotlight({ image, source, onReady, onFail }: SpotlightRendererProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = canvas?.parentElement;
    if (!canvas || !stage) return;
    let disposed = false;

    const coarse = matchMedia('(pointer: coarse)').matches;
    const dpr = Math.min(devicePixelRatio, coarse ? 1.5 : 2);
    const renderer = new WebGLRenderer({
      canvas,
      antialias: false,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(dpr);
    renderer.outputColorSpace = SRGBColorSpace;

    const uniforms = {
      uTex: { value: null as unknown },
      uTexSize: { value: new Vector2(1, 1) },
      uRes: { value: new Vector2(1, 1) },
      uObjPos: { value: new Vector2(...parseObjectPosition(image.objectPosition)) },
      uLight: { value: new Vector2() },
      uRadius: { value: 200 },
      uTime: { value: 0 },
    };
    const geometry = new PlaneGeometry(2, 2);
    const material = new ShaderMaterial({ uniforms, vertexShader, fragmentShader });
    const scene = new Scene();
    scene.add(new Mesh(geometry, material));
    const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);

    // Current and target light position in CSS px (reused objects, no per-frame allocation).
    const current: StagePoint = { x: 0, y: 0 };
    const target: StagePoint = { x: 0, y: 0 };
    let frame = 0;
    let visible = true;
    let placed = false;

    const resize = () => {
      const w = stage.clientWidth;
      const h = stage.clientHeight;
      renderer.setSize(w, h, false);
      uniforms.uRes.value.set(w * dpr, h * dpr);
      uniforms.uRadius.value = lightRadius(w, h) * dpr;
      requestRender();
    };

    const draw = (time: number) => {
      frame = 0;
      current.x += (target.x - current.x) * EASE;
      current.y += (target.y - current.y) * EASE;
      uniforms.uLight.value.set(current.x * dpr, current.y * dpr);
      uniforms.uTime.value = time / 1000;
      renderer.render(scene, camera);
      const moving =
        Math.abs(target.x - current.x) > SETTLE_PX || Math.abs(target.y - current.y) > SETTLE_PX;
      if (moving) requestRender();
    };

    function requestRender() {
      if (!frame && visible && !disposed && uniforms.uTex.value)
        frame = requestAnimationFrame(draw);
    }

    const unsubscribe = source.subscribe((point) => {
      target.x = point.x;
      target.y = point.y;
      if (!placed) {
        current.x = point.x;
        current.y = point.y;
        placed = true;
      }
      requestRender();
    });

    const onVisibility = () => {
      visible = document.visibilityState === 'visible';
      requestRender();
    };
    const intersection = new IntersectionObserver(([entry]) => {
      visible = Boolean(entry?.isIntersecting) && document.visibilityState === 'visible';
      requestRender();
    });
    intersection.observe(stage);
    document.addEventListener('visibilitychange', onVisibility);
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(stage);

    const onContextLost = (event: Event) => {
      event.preventDefault();
      onFail?.();
    };
    canvas.addEventListener('webglcontextlost', onContextLost);

    const textureUrl = imageLoader({ src: image.src, width: coarse ? 1200 : 1920 });
    new TextureLoader()
      .loadAsync(textureUrl)
      .then(async (texture) => {
        if (disposed) return texture.dispose();
        texture.colorSpace = SRGBColorSpace;
        uniforms.uTex.value = texture;
        const img = texture.image as { width: number; height: number };
        uniforms.uTexSize.value.set(img.width, img.height);
        await renderer.compileAsync(scene, camera); // no compile stutter on the first frame
        renderer.initTexture(texture);
        if (disposed) return;
        resize();
        draw(performance.now());
        canvas.style.opacity = '1';
        onReady?.();
      })
      .catch(() => onFail?.());

    return () => {
      disposed = true;
      if (frame) cancelAnimationFrame(frame);
      unsubscribe();
      intersection.disconnect();
      resizeObserver.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      (uniforms.uTex.value as { dispose?: () => void } | null)?.dispose?.();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    };
  }, [image, source, onReady, onFail]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 size-full opacity-0 transition-opacity duration-500 motion-reduce:transition-none"
    />
  );
}

/** "50% 22%" → [0.5, 0.22]; anything else falls back to centered. */
export function parseObjectPosition(value: string): [number, number] {
  const [x, y] = value.split(/\s+/).map((part) => Number.parseFloat(part) / 100);
  return [Number.isFinite(x) ? (x as number) : 0.5, Number.isFinite(y) ? (y as number) : 0.5];
}
