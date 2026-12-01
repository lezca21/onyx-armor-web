import type { Profession } from '@/domain/product';

/** Campaign photo per profession (Onyx photos; concealable uses a fitting shot). */
export const PROFESSION_PHOTO: Record<Profession, string> = {
  patrol: 'professions/patrol',
  concealable: 'editorial/model-07',
  'fire-ems': 'professions/fire-ems',
  tactical: 'professions/tactical',
  k9: 'professions/k9',
};
