import { z } from 'zod';
import { LocalizedText, localized } from './localized';
import { NijClaim } from './nij';

/** Professions the catalog is organized by (benchmark: navigation by profession). */
export const Profession = z.enum(['patrol', 'concealable', 'tactical', 'fire-ems', 'k9']);
export type Profession = z.infer<typeof Profession>;

/** Where a fact came from. Every product cites at least one source (CLAUDE.md content rules). */
export const SourceRef = z.object({
  url: z.url(),
  retrievedAt: z.iso.date(),
});
export type SourceRef = z.infer<typeof SourceRef>;

export const ImageRef = z.object({
  /** Path under /public, e.g. "/images/products/apollo/front.jpg". */
  src: z.string().startsWith('/'),
  alt: LocalizedText,
  width: z.number().int().positive(),
  height: z.number().int().positive(),
});
export type ImageRef = z.infer<typeof ImageRef>;

export const Document = z.object({
  href: z.string().min(1),
  label: LocalizedText,
});
export type Document = z.infer<typeof Document>;

const Slug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'kebab-case slug');

const ProductBase = z.object({
  slug: Slug,
  name: z.string().min(1),
  /** Drafts are kept in content but never rendered or linked (e.g. unconfirmed models). */
  status: z.enum(['draft', 'published']),
  summary: LocalizedText,
  features: localized(z.array(z.string().min(1))),
  images: z.array(ImageRef),
  datasheet: Document.optional(),
  catalogNumber: z.string().min(1).optional(),
  colors: z.array(z.string().min(1)),
  sources: z.array(SourceRef).min(1),
});

/** An outer carrier (the garment). Its protection comes from the panels it accepts. */
export const Carrier = ProductBase.extend({
  kind: z.literal('carrier'),
  professions: z.array(Profession).min(1),
  materials: localized(z.array(z.string().min(1))),
  compatiblePanels: z.array(Slug),
  /** Hard-plate pockets, e.g. "10 × 12 in". */
  platePockets: z.array(z.string().min(1)).default([]),
  /** Weight in pounds per size, only when published by Onyx. */
  weightBySize: z.record(z.string(), z.number().positive()).optional(),
});
export type Carrier = z.infer<typeof Carrier>;

/** A certified ballistic or stab panel: the part that carries the NIJ claim. */
export const BallisticPanel = ProductBase.extend({
  kind: z.literal('panel'),
  nij: NijClaim,
  /** As listed on the NIJ CPL; omitted when the listing does not state it. */
  fit: z.enum(['male', 'female', 'neutral']).optional(),
  /** Areal density in lb/ft² from the datasheet. */
  arealDensityPsf: z.number().positive().optional(),
  sizes: z.array(z.string().min(1)).default([]),
});
export type BallisticPanel = z.infer<typeof BallisticPanel>;

export const Product = z.discriminatedUnion('kind', [Carrier, BallisticPanel]);
export type Product = z.infer<typeof Product>;

/** The minimal shape a product card needs (interface segregation). */
export interface ProductSummary {
  slug: string;
  name: string;
  kind: Product['kind'];
  summary: LocalizedText;
  image: ImageRef | undefined;
}

export function toSummary(product: Product): ProductSummary {
  return {
    slug: product.slug,
    name: product.name,
    kind: product.kind,
    summary: product.summary,
    image: product.images[0],
  };
}
