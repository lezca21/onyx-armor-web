import type { BallisticPanel } from '@/domain/product';
import { image } from './images';

/**
 * Onyx ballistic and stab panels. NIJ claims were checked on the CJTTEC Compliant Products List
 * on 2026-11-30 (docs/nij-verification.md). Figures come from the 2025 datasheets.
 */
const CPL_06 = 'https://cjttec.org/cpl-ballistic-armor-06/';
const CPL_STAB = 'https://cjttec.org/cpl-stab-armor/';
const CHECKED = '2026-11-30';
const LEGACY = 'https://onyxarmor.com/wp-content/uploads/2026/01/';
const RETRIEVED = '2026-11-30';

const PANEL_IMAGES = [image('products/ballistics/01'), image('products/ballistics/04')];
const SOFT_SIZES = ['C1', 'C2', 'C3', 'C4', 'C5'];

function source(file: string) {
  return [
    { url: `${LEGACY}${file}`, retrievedAt: RETRIEVED },
    { url: 'https://onyxarmor.com/product/ballistics/', retrievedAt: RETRIEVED },
  ];
}

export const panels: BallisticPanel[] = [
  {
    kind: 'panel',
    slug: 'pro-air-iiia',
    name: 'PRO-AIR IIIA',
    status: 'published',
    summary: { en: 'Thin, flexible Level IIIA soft armor panel for everyday duty wear.' },
    features: { en: ['NIJ 0101.06 Level IIIA', 'Sizes C1–C5', '5-year panel warranty'] },
    images: PANEL_IMAGES,
    datasheet: {
      href: '/downloads/pro-air-iiia-datasheet.pdf',
      label: { en: 'PRO-AIR IIIA datasheet (PDF)' },
    },
    colors: [],
    sources: source('PRO-AIR-Level-IIIA.pdf'),
    fit: 'male',
    arealDensityPsf: 0.89,
    sizes: SOFT_SIZES,
    nij: {
      status: 'verified',
      standard: '0101.06',
      level: 'IIIA',
      model: 'PL-IIIA-01',
      testId: 'MC03144',
      cplUrl: CPL_06,
      verifiedAt: CHECKED,
    },
  },
  {
    kind: 'panel',
    slug: 'pro-air-iiia-female',
    name: 'PRO-AIR IIIA Female',
    status: 'published',
    summary: { en: 'Level IIIA panel shaped and certified for female officers.' },
    features: {
      en: ['NIJ 0101.06 Level IIIA', 'Female-specific certified model', 'Sizes C1–C5'],
    },
    images: PANEL_IMAGES,
    datasheet: {
      href: '/downloads/pro-air-iiia-female-datasheet.pdf',
      label: { en: 'PRO-AIR IIIA Female datasheet (PDF)' },
    },
    colors: [],
    sources: source('PRO-AIR-Level-IIIA-Female.pdf'),
    fit: 'female',
    arealDensityPsf: 0.89,
    sizes: SOFT_SIZES,
    nij: {
      status: 'verified',
      standard: '0101.06',
      level: 'IIIA',
      model: 'PLF-IIIA-01',
      testId: 'MC03144',
      cplUrl: CPL_06,
      verifiedAt: CHECKED,
    },
  },
  {
    kind: 'panel',
    slug: 'pro-air-ii',
    name: 'PRO-AIR II',
    status: 'published',
    summary: { en: 'The lightest Onyx soft armor panel, certified to Level II.' },
    features: { en: ['NIJ 0101.06 Level II', 'Sizes C1–C5', '5-year panel warranty'] },
    images: PANEL_IMAGES,
    datasheet: {
      href: '/downloads/pro-air-ii-datasheet.pdf',
      label: { en: 'PRO-AIR II datasheet (PDF)' },
    },
    colors: [],
    sources: source('PRO-AIR-Level-II.pdf'),
    fit: 'male',
    arealDensityPsf: 0.69,
    sizes: SOFT_SIZES,
    nij: {
      status: 'verified',
      standard: '0101.06',
      level: 'II',
      model: 'PL-II-01',
      testId: 'MC03167',
      cplUrl: CPL_06,
      verifiedAt: CHECKED,
    },
  },
  {
    kind: 'panel',
    slug: 'pro-air-ii-female',
    name: 'PRO-AIR II Female',
    status: 'published',
    summary: { en: 'Level II panel certified for female officers.' },
    features: { en: ['NIJ 0101.06 Level II', 'Female-specific certified model', 'Sizes C1–C5'] },
    images: PANEL_IMAGES,
    datasheet: {
      href: '/downloads/pro-air-ii-datasheet.pdf',
      label: { en: 'PRO-AIR II datasheet (PDF)' },
    },
    colors: [],
    sources: source('PRO-AIR-Level-II.pdf'),
    fit: 'female',
    sizes: SOFT_SIZES,
    nij: {
      status: 'verified',
      standard: '0101.06',
      level: 'II',
      model: 'PLF-II-01',
      cplUrl: CPL_06,
      verifiedAt: CHECKED,
    },
  },
  {
    kind: 'panel',
    slug: 'pax-ii',
    name: 'PAX-II',
    status: 'published',
    summary: { en: 'Level II panel at 0.166 in thick for low-profile concealable carriers.' },
    features: { en: ['NIJ 0101.06 Level II', '0.166 in thick', 'Sizes C1–C5'] },
    images: PANEL_IMAGES,
    datasheet: { href: '/downloads/pax-ii-datasheet.pdf', label: { en: 'PAX-II datasheet (PDF)' } },
    colors: [],
    sources: source('PAX-Level-II.pdf'),
    fit: 'male',
    arealDensityPsf: 0.94,
    sizes: SOFT_SIZES,
    nij: {
      status: 'verified',
      standard: '0101.06',
      level: 'II',
      model: 'PAX-II',
      testId: 'MC02855',
      cplUrl: CPL_06,
      verifiedAt: CHECKED,
    },
  },
  {
    kind: 'panel',
    slug: 'argus',
    name: 'ARGUS',
    status: 'published',
    summary: { en: 'Level IIIA panel built from Twaron aramid layers.' },
    features: { en: ['NIJ 0101.06 Level IIIA', 'Twaron U590 and 3000D', 'Sizes C1–C5'] },
    images: PANEL_IMAGES,
    datasheet: {
      href: '/downloads/argus-iiia-datasheet.pdf',
      label: { en: 'ARGUS datasheet (PDF)' },
    },
    colors: [],
    sources: source('ARGUS-Level-IIIA.pdf'),
    fit: 'male',
    arealDensityPsf: 1.26,
    sizes: SOFT_SIZES,
    nij: {
      status: 'verified',
      standard: '0101.06',
      level: 'IIIA',
      model: 'ARGUS',
      testId: 'MC02995',
      cplUrl: CPL_06,
      verifiedAt: CHECKED,
    },
  },
  {
    kind: 'panel',
    slug: 'spike-ii',
    name: 'SPIKE II',
    status: 'published',
    summary: { en: 'Stab-resistant panel for corrections and close-contact duty.' },
    features: { en: ['NIJ 0115.00 Level 2', 'Spike and edged-blade threats'] },
    images: PANEL_IMAGES,
    datasheet: { href: '/downloads/spike-datasheet.pdf', label: { en: 'SPIKE datasheet (PDF)' } },
    colors: [],
    sources: source('SPIKE-Level-1-2-3-.pdf'),
    arealDensityPsf: 0.53,
    sizes: [],
    nij: {
      status: 'verified',
      standard: '0115.00',
      level: 'Level 2',
      model: 'PS-2-02',
      cplUrl: CPL_STAB,
      verifiedAt: CHECKED,
    },
  },
  {
    // Named on the datasheet (SPK-1) but not listed for Onyx on the stab CPL: never published.
    kind: 'panel',
    slug: 'spike-i',
    name: 'SPIKE I',
    status: 'draft',
    summary: { en: 'Stab-resistant panel.' },
    features: { en: [] },
    images: [],
    colors: [],
    sources: source('SPIKE-Level-1-2-3-.pdf'),
    sizes: [],
    nij: { status: 'unverified', claimed: 'SPK-1, NIJ 0115.00', source: CPL_STAB },
  },
];
