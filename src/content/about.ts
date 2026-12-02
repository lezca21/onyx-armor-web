import json from '../../content/legacy/about-us.json';
import { LegacyPage } from '@/domain/legacy-page';

/** The About text of onyxarmor.com as published (scripts/import-about.mjs), validated at build. */
export const aboutPage = LegacyPage.parse(json);
