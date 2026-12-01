import { z } from 'zod';

/**
 * NIJ standards relevant to Onyx products.
 * - 0101.06: ballistic resistance (legacy levels II, IIA, IIIA, III, IV)
 * - 0101.07: ballistic resistance (new levels HG1, HG2, RF1, RF2, RF3)
 * - 0115.00: stab resistance (spike / edged blade, levels 1–3)
 */
export const NIJ_LEVELS = {
  '0101.06': ['IIA', 'II', 'IIIA', 'III', 'IV'],
  '0101.07': ['HG1', 'HG2', 'RF1', 'RF2', 'RF3'],
  '0115.00': ['Spike 1', 'Spike 2', 'Spike 3'],
} as const;

export const NijStandard = z.enum(['0101.06', '0101.07', '0115.00']);
export type NijStandard = z.infer<typeof NijStandard>;

const VerifiedNijClaim = z
  .object({
    status: z.literal('verified'),
    standard: NijStandard,
    level: z.string().min(1),
    /** Manufacturer model designation as listed by NIJ (e.g. "PL-IIIA-01"). */
    model: z.string().min(1),
    /** NIJ test/listing identifier when published on the datasheet (e.g. "MC03144"). */
    testId: z.string().min(1).optional(),
    /** Where the listing was checked on the NIJ Compliant Products List. */
    cplUrl: z.url(),
    /** ISO date (YYYY-MM-DD) of the check. */
    verifiedAt: z.iso.date(),
  })
  .refine((c) => (NIJ_LEVELS[c.standard] as readonly string[]).includes(c.level), {
    message: 'Level does not exist in this NIJ standard',
    path: ['level'],
  });

const UnverifiedNijClaim = z.object({
  status: z.literal('unverified'),
  /** What the source claims, kept for the verification task. Never rendered. */
  claimed: z.string().min(1),
  source: z.url(),
});

/**
 * A certification claim. Only `verified` claims may ever be shown to visitors
 * (docs/decisions.md D10): publishing a wrong NIJ claim is a legal risk.
 */
export const NijClaim = z.discriminatedUnion('status', [VerifiedNijClaim, UnverifiedNijClaim]);
export type NijClaim = z.infer<typeof NijClaim>;
export type VerifiedNijClaim = Extract<NijClaim, { status: 'verified' }>;

export function isVerified(claim: NijClaim): claim is VerifiedNijClaim {
  return claim.status === 'verified';
}

/** Badge text, e.g. "IIIA · NIJ 0101.06". Accepts verified claims only, by type. */
export function nijLabel(claim: VerifiedNijClaim): string {
  return `${claim.level} · NIJ ${claim.standard}`;
}

/** Closest 0101.07 level for a 0101.06 level (NIJ guidance); `undefined` when none applies. */
const LEGACY_TO_CURRENT: Readonly<Record<string, string>> = {
  II: 'HG1',
  IIIA: 'HG2',
  III: 'RF1',
  IV: 'RF3',
};

export function equivalentLevel(legacyLevel: string): string | undefined {
  return LEGACY_TO_CURRENT[legacyLevel];
}
