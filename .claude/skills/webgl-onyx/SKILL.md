---
name: webgl-onyx
description: Project rules for any WebGL / three.js work in the Onyx Armor site (the flashlight hero shader and any future 3D vest stage). Use when writing, reviewing or debugging code that imports three, creates a canvas, writes GLSL, or animates WebGL from scroll or pointer input.
---

# WebGL rules for this project

Distilled from the threejsresources.com guides and the "Fix a slow scene" checklist. For API
details or version-specific snippets, query the `threejsresources` MCP server (never send client
data in queries; they are logged).

## When to use WebGL at all

- WebGL is an **enhancement**. Every WebGL feature has a CSS/HTML renderer with the same props
  contract, used for: no WebGL2, coarse pointers by default, `prefers-reduced-motion`,
  `Save-Data`, and after a lost context.
- Tier selection is a pure, unit-tested function (`chooseVestTier` in `src/features/vest3d/parts.ts`).
  URL override `?vest=poster|webgl` exists for play tests. The fallback is a still render of the
  same scene (`scripts/render-vest-poster.mjs`), framed like the canvas so the swap does not move.

## Loading

- `three` is imported only under `**/webgl/**` and loaded with dynamic `import()` from a client
  component, after the first pointer move or `requestIdleCallback`, never in the initial bundle.
  E2E asserts `window.__THREE__` is undefined after load.
- One canvas per page. Decorative canvases are `aria-hidden="true"`; all text stays in HTML.
- Compile shaders before revealing (`renderer.compile` / `compileAsync`), then cross-fade from the
  CSS renderer, so the swap is invisible.

## Rendering cost

- `renderer.setPixelRatio(Math.min(devicePixelRatio, isMobile ? 1.5 : 2))`; no antialias at ≥ 1.5.
- Render on demand: run the RAF loop only while the light is moving or easing; stop when idle.
- Pause when the canvas is off-screen (IntersectionObserver) or the tab is hidden.
- Never allocate objects inside the frame loop; reuse vectors and uniforms.
- In React, never `setState` per frame: mutate refs/uniforms.
- Keep textures ≤ 2048 px (1024 px when not full-screen); prefer one texture per effect.
- Post-processing: none on mobile; at most 1–2 cheap passes on desktop.

## Lifecycle

- Dispose geometry, material, textures and renderer on unmount; remove listeners.
- Handle `webglcontextlost` (fall back to CSS) and `webglcontextrestored`.
- Shaders are TypeScript template strings (no .glsl loaders needed with Turbopack).

## Pointer and scroll

- Pointer: ease toward the target with `gsap.quickTo` or a damped lerp; read input in events,
  apply in the frame loop.
- Scroll-driven WebGL reads ScrollTrigger progress in the frame loop (scrub, `ease: "none"`),
  never `getBoundingClientRect` per frame. Lenis is synced through `gsap.ticker`.
- Reduced motion: no drift, no inertia, static lit composition.

## Review checklist

- [ ] Not in the initial bundle; loads lazily.
- [ ] CSS fallback renders identically in layout (no CLS on swap).
- [ ] DPR capped; on-demand rendering; paused off-screen.
- [ ] Everything disposed on unmount; context loss handled.
- [ ] No per-frame allocations or React state updates.
