import { NIJ_LEVELS, isVerified, type VerifiedNijClaim } from './nij';
import type { Carrier, Product } from './product';

/**
 * Verified NIJ claims of the panels a carrier accepts. A carrier is never certified itself:
 * its protection is that of the certified panel inside it, so UI must say "accepts".
 */
export function acceptedPanelClaims(
  carrier: Carrier,
  products: readonly Product[],
): VerifiedNijClaim[] {
  return carrier.compatiblePanels.flatMap((slug) => {
    const panel = products.find((p) => p.slug === slug);
    return panel?.kind === 'panel' && panel.status === 'published' && isVerified(panel.nij)
      ? [panel.nij]
      : [];
  });
}

/** Distinct levels of a standard, in the standard's own order (e.g. ["II", "IIIA"]). */
export function distinctLevels(
  claims: readonly VerifiedNijClaim[],
  standard: VerifiedNijClaim['standard'],
): string[] {
  const order: readonly string[] = NIJ_LEVELS[standard];
  const levels = new Set(claims.filter((c) => c.standard === standard).map((c) => c.level));
  return order.filter((level) => levels.has(level));
}
