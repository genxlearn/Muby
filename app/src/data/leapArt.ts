import type { ArtName } from './art';

/** `box` is the toy box among the nine objects, the only skill 3.4 kept it for. */
export type SkillArt = ArtName | 'box';
type Three<T> = readonly [T, T, T];

interface LeapArt {
  /** The three signs on Tuần này, in order. */
  signs: Three<ArtName>;
  /** The same three at the top of their own sheet, where they differ. */
  sheets?: Three<ArtName>;
  /** The three milestones, in order. */
  skills: Three<SkillArt>;
  /** Leap → Hôm nay. Also over the skills, unless `skillsTop` says otherwise. */
  today: ArtName;
  skillsTop?: ArtName;
  /** The Leap's own page, the page she reads, and its article in Thư viện. */
  detail: ArtName;
  read: ArtName;
  article: ArtName;
}

/* Figma draws every `detail` and `read`, and Leap 2 and 8 in full. The rest is
   picked from the same drawings to match the words. */
export const leapArt: Record<number, LeapArt> = {
  1: {
    signs: ['cover-ears', 'hungry', 'yawn'],
    skills: ['listen', 'sing', 'cuddle'],
    today: 'listen', detail: 'listen', read: 'listen', article: 'listen',
  },
  2: {
    signs: ['frown', 'wants-up', 'cover-ears'],
    sheets: ['rattle', 'cuddle', 'cover-ears'],
    skills: ['listen', 'smile', 'hands'],
    today: 'rattle', skillsTop: 'listen', detail: 'hands', read: 'sing', article: 'sing',
  },
  3: {
    signs: ['follow-ball', 'yawn', 'sing'],
    skills: ['rolling-away', 'listen', 'watch-toy'],
    today: 'watch-toy', detail: 'watch-toy', read: 'follow-ball', article: 'follow-ball',
  },
  4: {
    signs: ['hungry', 'cry', 'yawn'],
    skills: ['rolling-away', 'peekaboo', 'watch-toy'],
    today: 'peekaboo', detail: 'peekaboo', read: 'arms-out', article: 'peekaboo',
  },
  5: {
    signs: ['mum-leaves', 'rolling-away', 'hug-leg'],
    skills: ['peekaboo', 'follow-ball', 'arms-out'],
    today: 'mum-leaves', detail: 'rolling-away', read: 'mum-leaves', article: 'mum-leaves',
  },
  6: {
    signs: ['watch-toy', 'frown', 'hug-leg'],
    skills: ['point-ball', 'tidy-together', 'arms-out'],
    today: 'compare', detail: 'compare', read: 'compare', article: 'compare',
  },
  7: {
    signs: ['frown', 'open-box', 'mum-leaves'],
    skills: ['teddy', 'mum-leaves', 'wipe'],
    today: 'tidy-together', detail: 'tidy-together', read: 'tidy-together', article: 'sleeve',
  },
  8: {
    signs: ['hug-leg', 'frown', 'sleeve'],
    sheets: ['mum-leaves', 'point-ball', 'sleeve'],
    skills: ['box', 'point-ball', 'tidy-together'],
    today: 'mum-leaves', skillsTop: 'tidy-together', detail: 'open-box', read: 'open-box', article: 'open-box',
  },
  9: {
    signs: ['cup-edge', 'stack', 'frown'],
    skills: ['chair', 'follow-ball', 'teddy'],
    today: 'cup-edge', detail: 'cup-edge', read: 'drop-spoon', article: 'drop-spoon',
  },
  10: {
    signs: ['sleeve', 'name', 'book-dad'],
    skills: ['smile', 'name', 'book-mum'],
    today: 'book-mum', detail: 'book-dad', read: 'book-mum', article: 'book-mum',
  },
};

/** Leap → Hôm nay outside a Leap. */
export const restArt = { 'before-first': 'listen', between: 'open-box', 'after-all': 'wipe' } as const;
