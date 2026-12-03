import type { Locale } from '../i18n/locale';

// The title under each instructor's name on the home page and /instructors/ (owner, 2026-11-23); everyone not named
// here is a junior instructor
const ROLES: Record<Locale, { named: Record<string, string>; junior: string }> = {
  en: {
    named: {
      'elif-arzu-ogan': 'Owner & Master Instructor',
      'goknur-dipli': 'Senior Instructor & Mentor',
      'gokben-oztekin': 'Senior Instructor',
    },
    junior: 'Junior Instructor',
  },
  nl: {
    named: {
      'elif-arzu-ogan': 'Eigenaar & master-instructeur',
      'goknur-dipli': 'Senior instructeur & mentor',
      'gokben-oztekin': 'Senior instructeur',
    },
    junior: 'Junior instructeur',
  },
};

export const trainerRole = (slug: string, locale: Locale) => ROLES[locale].named[slug] ?? ROLES[locale].junior;

/** The trainers with a named role, for the build's check that every slug exists. */
export const NAMED_TRAINER_SLUGS = Object.keys(ROLES.en.named);
