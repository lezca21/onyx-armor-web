import { Company } from '@/domain/company';

/**
 * Onyx Armor company data from the legacy site (retrieved 2026-11-30).
 * Facts marked `confirmed: false` are contradictory between legacy sources and stay hidden
 * until Onyx confirms them (docs/content-checklist.md).
 */
const RETRIEVED = '2026-11-30';
const about = { url: 'https://onyxarmor.com/about-us/', retrievedAt: RETRIEVED };
const home = { url: 'https://onyxarmor.com/', retrievedAt: RETRIEVED };

export const company: Company = Company.parse({
  name: 'Onyx Armor',
  legalName: 'Onyx Protective Group, Inc.',
  tagline: { en: 'Tech for Life' },
  address: {
    street: '7359 NW 34 St',
    city: 'Miami',
    region: 'FL',
    postalCode: '33122',
    country: 'US',
  },
  phone: { display: '(800) 553-4473', e164: '+18005534473' },
  email: 'info@onyxarmor.com',
  socials: [
    { network: 'facebook', url: 'https://www.facebook.com/onyxarmor' },
    { network: 'instagram', url: 'https://www.instagram.com/onyxarmor/' },
    { network: 'linkedin', url: 'https://www.linkedin.com/company/onyxarmor/' },
    { network: 'youtube', url: 'https://www.youtube.com/@OnyxArmor' },
  ],
  certifications: [
    {
      id: 'nij',
      name: 'NIJ 0101.06',
      issuer: 'National Institute of Justice',
      detail: { en: 'Soft armor panels listed on the NIJ Compliant Products List' },
      imageId: 'certifications/nij',
      href: 'https://cjttec.org/cpl-ballistic-armor-06/',
    },
    {
      id: 'iso-9001',
      name: 'ISO 9001:2015',
      issuer: 'Icontec / IQNet',
      detail: { en: 'Quality management system, certificate SC-CER673353, since 2019' },
      imageId: 'certifications/icontec-iso-9001',
    },
    {
      id: 'made-in-usa',
      name: 'Made in USA',
      issuer: 'Onyx Armor',
      detail: { en: 'Designed and manufactured in Miami, Florida' },
      imageId: 'certifications/made-in-usa',
    },
    {
      id: 'naspo',
      name: 'NASPO ValuePoint',
      issuer: 'NASPO ValuePoint',
      detail: { en: 'Cooperative purchasing contract holder' },
      imageId: 'certifications/naspo',
    },
  ],
  warranty: {
    panelsMonths: 60,
    carriersMonths: 12,
    fitGuaranteeDays: 60,
    source: {
      url: 'https://onyxarmor.com/wp-content/uploads/2021/08/2021-Onyx-Armor-Warranty-5.1.21.pdf',
      retrievedAt: RETRIEVED,
    },
  },
  facts: [
    {
      id: 'founded',
      label: { en: 'Under the Onyx brand since' },
      value: { en: '2010' },
      confirmed: true,
      source: about,
    },
    {
      id: 'facility',
      label: { en: 'Own factory in Miami since' },
      value: { en: '2017' },
      confirmed: true,
      source: about,
    },
    {
      id: 'iso-since',
      label: { en: 'ISO 9001 certified since' },
      value: { en: 'March 2019' },
      confirmed: true,
      source: about,
    },
    {
      id: 'facility-size',
      label: { en: 'Factory size' },
      value: { en: '20,000–30,000 sq ft (sources disagree)' },
      confirmed: false,
      source: about,
    },
    {
      id: 'units-made',
      label: { en: 'Armor systems manufactured since 2017' },
      value: { en: '130,000–200,000+ (sources disagree)' },
      confirmed: false,
      source: about,
    },
    {
      id: 'experience',
      label: { en: 'Years in the industry' },
      value: { en: '20+' },
      confirmed: false,
      source: home,
    },
  ],
});
