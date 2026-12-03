// Links at the bottom of each trainer's page, by trainer slug (the build checks every slug exists)
export type RelatedLinkKey = 'reformer' | 'academyTraining' | 'prenatal' | 'strength' | 'academyBecome';

export const RELATED_LINK_PATHS: Record<RelatedLinkKey, string> = {
  reformer: '/reformer-pilates-amsterdam/',
  academyTraining: '/academy/',
  prenatal: '/prenatal-pilates-amsterdam/',
  strength: '/workouts/functional-training/',
  academyBecome: '/academy/',
};

export const RELATED_LINKS_BY_TRAINER: Record<string, RelatedLinkKey[]> = {
  'elif-arzu-ogan': ['reformer', 'academyTraining', 'prenatal'],
  'gokben-oztekin': ['reformer'],
  'goknur-dipli': ['reformer', 'strength'],
  'gulce-koc': ['reformer', 'academyBecome'],
  'lal-avgen': ['reformer', 'academyBecome'],
  'nisan-atalay': ['reformer', 'academyBecome'],
  'kelly-tin': ['reformer', 'academyBecome'],
  'gamze-karadag': ['reformer', 'academyBecome'],
};
