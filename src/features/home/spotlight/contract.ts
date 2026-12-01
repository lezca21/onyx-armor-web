/** A position in pixels relative to the spotlight stage's top-left corner. */
export interface StagePoint {
  x: number;
  y: number;
}

/** Where the light should be. Pointer-driven or autonomous; renderers do not care which. */
export interface SpotlightSource {
  subscribe(listener: (point: StagePoint) => void): () => void;
}

/**
 * The contract every flashlight renderer fulfils (Liskov substitution): the CSS renderer and the
 * WebGL renderer are interchangeable behind it (docs/decisions.md D7).
 */
export interface SpotlightRendererProps {
  /** Same source and crop as the hero photo underneath, so the lit layer aligns exactly. */
  image: { src: string; sizes: string; objectPosition: string };
  source: SpotlightSource;
  /** Called once the renderer is showing; used to swap renderers without a visible gap. */
  onReady?: () => void;
  /** Called if the renderer cannot continue (e.g. WebGL context lost). */
  onFail?: () => void;
}

/** Light radius in px for a stage size: large enough to frame the vest, never the whole photo. */
export function lightRadius(width: number, height: number): number {
  return Math.round(Math.min(320, Math.max(110, Math.min(width, height) * 0.34)));
}
