import { ShieldCheck } from 'lucide-react';
import { nijLabel, type VerifiedNijClaim } from '@/domain/nij';
import { cn } from '@/lib/cn';

/**
 * NIJ level + standard ("IIIA · NIJ 0101.06"). Accepts only verified claims, so an unverified
 * claim cannot be rendered by mistake (docs/decisions.md D10). Links to the CPL listing.
 */
export function NijBadge({
  claim,
  tone = 'dark',
  className,
}: {
  claim: VerifiedNijClaim;
  tone?: 'dark' | 'light';
  className?: string;
}) {
  return (
    <a
      href={claim.cplUrl}
      target="_blank"
      rel="noreferrer"
      className={cn(
        'inline-flex min-h-8 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold tracking-wide whitespace-nowrap',
        tone === 'dark'
          ? 'border-ink-50/40 text-ink-50 hover:border-ink-50'
          : 'border-ink-950 text-ink-950',
        className,
      )}
    >
      <ShieldCheck aria-hidden="true" className="size-3.5" />
      {nijLabel(claim)}
      <span className="sr-only">
        , model {claim.model}: view the NIJ listing (opens in a new tab)
      </span>
    </a>
  );
}
