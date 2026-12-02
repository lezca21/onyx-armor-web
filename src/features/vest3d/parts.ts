/**
 * The 3D vest (F15), as data: which model nodes are shown and how each part travels while the
 * vest assembles. Pure, so the assembly timing is unit-tested and shared by the WebGL scene and
 * the HTML labels. The model is the configurator's illustrative carrier until Onyx provides its
 * own (docs/decisions.md D21).
 */
export type VestPartId =
  | 'back-shell'
  | 'back-panel'
  | 'front-panel'
  | 'front-shell'
  | 'shoulders'
  | 'side-straps'
  | 'molle'
  | 'details';

export interface VestPart {
  id: VestPartId;
  /** Model node names (procedural parts have none: the scene builds them). */
  nodes: readonly string[];
  /** Where the part starts when the vest is taken apart, in model units (vest ≈ 0.65 tall). */
  from: readonly [number, number, number];
}

/** Assembly order: from the back of the vest to the front details. */
export const VEST_PARTS: readonly VestPart[] = [
  { id: 'back-shell', nodes: ['shell_back', 'creases_back'], from: [0, 0.05, -0.75] },
  { id: 'back-panel', nodes: [], from: [-0.55, 0.1, -0.45] },
  { id: 'front-panel', nodes: [], from: [0.55, 0.1, 0.45] },
  { id: 'front-shell', nodes: ['shell_front', 'creases_front'], from: [0, 0.05, 0.8] },
  { id: 'shoulders', nodes: ['shoulders', 'drag_strap'], from: [0, 0.45, 0] },
  { id: 'side-straps', nodes: ['side_straps'], from: [0, -0.4, 0] },
  { id: 'molle', nodes: ['molle_front_3row', 'molle_back_3row'], from: [0, -0.3, 0.55] },
  {
    id: 'details',
    nodes: [
      'cover_flap_buttons',
      'pocket_napoleon_left',
      'pocket_napoleon_right',
      'id_front_name_strip',
      'badge_round_4g',
      'loop_mic',
    ],
    from: [0.2, 0.25, 0.9],
  },
];

/** Every model node the assembled vest shows; all other variants in the file stay hidden. */
export const VISIBLE_NODES: ReadonlySet<string> = new Set(VEST_PARTS.flatMap((p) => p.nodes));

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const easeOutCubic = (t: number) => 1 - (1 - t) ** 3;

/**
 * How assembled part `index` is (0 apart → 1 in place) at overall progress `p` (0 → 1). Parts
 * arrive one after another with some overlap, so the build reads as a sequence.
 */
export function partProgress(p: number, index: number, count: number): number {
  const span = 1 / count;
  const start = index * span * 0.85;
  const local = clamp01((clamp01(p) - start) / (span * 1.6));
  return easeOutCubic(local);
}

/** The part being assembled at progress `p` (the one whose label is highlighted). */
export function activePart(p: number, count: number): number {
  for (let i = count - 1; i >= 0; i -= 1) {
    if (partProgress(p, i, count) > 0.05) return i;
  }
  return 0;
}

export type VestTier = 'webgl' | 'poster';

/** WebGL only where it helps: WebGL2, motion allowed, no data saver. `?vest=` forces a tier. */
export function chooseVestTier(c: {
  webgl2: boolean;
  reducedMotion: boolean;
  saveData: boolean;
  override: string | null;
}): VestTier {
  if (c.override === 'poster' || c.override === 'webgl') return c.override;
  return c.webgl2 && !c.reducedMotion && !c.saveData ? 'webgl' : 'poster';
}
