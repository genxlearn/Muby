import type { ArtName } from './art';

/** `box` is the toy box among the nine objects, the only skill 3.4 kept it for. */
export type SkillArt = ArtName | 'box';
type Three<T> = readonly [T, T, T];

interface LeapArt {
  /** The three signs on Tuần này, in order. */
  signs: Three<ArtName>;
  /** The same three at the top of their own sheet, where they differ. */
  sheets?: Three<ArtName>;
  /** The three skills in the tiles on Tuần này, where Figma draws them. The
   *  other Leaps show the picture of the game that goes with the skill. */
  skills?: Three<SkillArt>;
  /** Leap → Hôm nay. */
  today: ArtName;
  /** The game whose picture is over "Kỹ năng của bé", and over its EASY. */
  skillsTop: 0 | 1 | 2;
  easyTop: 0 | 1 | 2;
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
    today: 'listen', skillsTop: 2, easyTop: 2, detail: 'listen', read: 'listen', article: 'listen',
  },
  2: {
    signs: ['frown', 'wants-up', 'cover-ears'],
    sheets: ['rattle', 'cuddle', 'cover-ears'],
    today: 'rattle', skillsTop: 0, easyTop: 2, detail: 'hands', read: 'sing', article: 'sing',
  },
  3: {
    signs: ['follow-ball', 'yawn', 'sing'],
    today: 'watch-toy', skillsTop: 1, easyTop: 1, detail: 'watch-toy', read: 'follow-ball', article: 'follow-ball',
  },
  4: {
    signs: ['hungry', 'cry', 'yawn'],
    today: 'peekaboo', skillsTop: 0, easyTop: 0, detail: 'peekaboo', read: 'arms-out', article: 'peekaboo',
  },
  5: {
    signs: ['mum-leaves', 'rolling-away', 'hug-leg'],
    today: 'mum-leaves', skillsTop: 2, easyTop: 0, detail: 'rolling-away', read: 'mum-leaves', article: 'mum-leaves',
  },
  6: {
    signs: ['watch-toy', 'frown', 'hug-leg'],
    today: 'compare', skillsTop: 1, easyTop: 1, detail: 'compare', read: 'compare', article: 'compare',
  },
  7: {
    signs: ['frown', 'open-box', 'mum-leaves'],
    today: 'tidy-together', skillsTop: 0, easyTop: 1, detail: 'tidy-together', read: 'tidy-together', article: 'sleeve',
  },
  8: {
    signs: ['hug-leg', 'frown', 'sleeve'],
    sheets: ['mum-leaves', 'point-ball', 'sleeve'],
    skills: ['box', 'point-ball', 'tidy-together'],
    today: 'mum-leaves', skillsTop: 0, easyTop: 0, detail: 'open-box', read: 'open-box', article: 'open-box',
  },
  9: {
    signs: ['cup-edge', 'stack', 'frown'],
    today: 'cup-edge', skillsTop: 1, easyTop: 0, detail: 'cup-edge', read: 'drop-spoon', article: 'drop-spoon',
  },
  10: {
    signs: ['sleeve', 'name', 'book-dad'],
    today: 'book-mum', skillsTop: 1, easyTop: 1, detail: 'book-dad', read: 'book-mum', article: 'book-mum',
  },
};

/** Leap → Hôm nay outside a Leap. */
export const restArt = { 'before-first': 'listen', between: 'open-box', 'after-all': 'wipe' } as const;
