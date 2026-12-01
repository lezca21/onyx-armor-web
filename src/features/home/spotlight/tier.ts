/**
 * Which flashlight renderer the hero uses (docs/decisions.md D7). Pure, so every rule is tested.
 *
 * - `none`  — static, fully lit photo (reduced motion: no moving light at all).
 * - `css`   — compositor-only CSS layers; the default and the fallback everywhere.
 * - `webgl` — shader with falloff and grain; only with WebGL2, a fine pointer and no data saving.
 */
export type SpotlightTier = 'none' | 'css' | 'webgl';

export interface SpotlightCapabilities {
  webgl2: boolean;
  finePointer: boolean;
  reducedMotion: boolean;
  saveData: boolean;
  /** `?spotlight=none|css|webgl` play-test override. */
  override?: string | null;
}

const TIERS: readonly SpotlightTier[] = ['none', 'css', 'webgl'];

export function chooseSpotlightTier(c: SpotlightCapabilities): SpotlightTier {
  if (c.override && (TIERS as readonly string[]).includes(c.override)) {
    const forced = c.override as SpotlightTier;
    return forced === 'webgl' && !c.webgl2 ? 'css' : forced;
  }
  if (c.reducedMotion) return 'none';
  if (!c.webgl2 || !c.finePointer || c.saveData) return 'css';
  return 'webgl';
}

/**
 * Autonomous drift for touch screens while nobody is touching: a slow Lissajous path around the
 * vest, as fractions of the stage (0–1). `t` is in seconds.
 */
export function driftPosition(t: number): { x: number; y: number } {
  return {
    x: 0.5 + 0.22 * Math.sin(t * 0.45),
    y: 0.42 + 0.16 * Math.sin(t * 0.7 + 1.2),
  };
}
