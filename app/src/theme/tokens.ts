/* ============================================================
   MUBY DESIGN SYSTEM v2.0 — TOKENS (React Native port)

   Source of truth: the Figma file "Muby — UI v2.0 (Peachy design
   system)", page Foundations. Every hex below was read off the Figma
   REST API (file MJWQvXPYVgGdwpZ2KlzuHw, node 3:6) in both the Light
   and Dark modes of the `Color` collection — none of it is eyeballed
   from a screenshot. See app/REDESIGN-v2.1.md §10 for the full table.

   React Native has no CSS variables, so the collection becomes a typed
   object with one record per mode.

   Naming: the Figma token name is given in a comment where this file's
   key differs (e.g. bgSunken is Figma's `bg/inset`). Keys kept their
   v1 names so the screens did not all have to change at once; the
   values are what moved.
   ============================================================ */
import { TextStyle, ViewStyle } from 'react-native';

export type ThemeMode = 'light' | 'dark';
/** What the mother chose. 'auto' follows the phone; the other two pin it.
 *  Kept apart from ThemeMode because every colour lookup wants a resolved
 *  mode, and only the settings row cares which of the three she picked. */
export type ThemePref = 'auto' | 'light' | 'dark';

export type ActivityKind = 'feed' | 'sleep' | 'diaper' | 'growth';
export type ActivityColor = { bg: string; fg: string };

export interface ThemeColors {
  /* ---- Surfaces ---- */
  bgCanvas: string;      // bg/canvas — the screen behind everything
  bgBase: string;        // bg/base
  bgElevated: string;    // bg/elevated — cards, sheets, the nav pill
  bgSurface: string;     // bg/surface — a panel resting on a card
  bgSunken: string;      // bg/inset — wells, track backgrounds
  bgInverse: string;     // bg/inverse
  bgDisabled: string;    // bg/disabled
  bgAccentSoft: string;  // bg/brand-subtle

  /* ---- Text ---- */
  textPrimary: string;
  textSecondary: string;
  textMuted: string;     // text/placeholder
  textOnAccent: string;
  textBrand: string;
  textAi: string;
  textSuccess: string;
  textWarning: string;
  textDanger: string;

  /* ---- Brand ---- */
  accentPrimary: string; // bg/brand        — coral, the one brand colour
  accentHover: string;   // bg/brand-pressed
  accentSoftBg: string;  // bg/brand-tonal
  glowPeach: string;     // bg/glow-peach
  glowPink: string;      // bg/glow-pink

  /* ---- Status ---- */
  success: string;       // bg/success
  warning: string;       // bg/warning
  danger: string;        // bg/danger
  successSoft: string;   // bg/success-subtle
  warningSoft: string;   // bg/warning-subtle
  dangerSoft: string;    // bg/danger-subtle

  /* ---- Gradient hero (two stops) + text on hero ----
     Foundations has no hero gradient: B1 v2 drops the orange hero card.
     Until that screen is rebuilt these two stops are real Foundations
     tokens rather than an invented ramp. */
  gradientHero: [string, string];
  textOnHero: string;

  /* ---- Borders ----
     Foundations defines exactly two border weights, so borderSubtle and
     borderDefault both resolve to `border/default`; borderStrong is
     `border/strong`. */
  borderSubtle: string;
  borderDefault: string;
  borderStrong: string;
  borderFocus: string;
  borderAi: string;

  /* ---- Icons ---- */
  iconPrimary: string;
  iconSecondary: string;
  iconBrand: string;
  iconAi: string;

  /* ---- "Bống nhận thấy" (AI) ---- */
  ai: string;            // bg/ai
  aiSubtle: string;      // bg/ai-subtle
  aiTonal: string;       // bg/ai-tonal

  /* ---- Per-activity colours: Ăn · Ngủ · Tã · Lớn ---- */
  activity: Record<ActivityKind, ActivityColor>;

  /* ---- Leap intensity 1..5 (1 nắng → 5 bão) + readable ink ----
     Figma's `leap/1..5`. Identical in both modes: the ramp carries
     meaning, so it is not re-tinted for dark. */
  intensity: Record<1 | 2 | 3 | 4 | 5, string>;
  intensityInk: Record<1 | 2 | 3 | 4 | 5, string>;

  /* ---- The same five levels as a filled calendar cell ----
     The bar ramp above is read at 20x4pt, so levels 1-2 are saturated
     greens. A 46pt cell carrying a number needs the quiet end of the
     ramp to be a tint instead, which is what the Figma calendar frame
     draws - and those two tints are already in the palette as the
     nappy and growth activity colours, fg included. */
  intensityCell: Record<1 | 2 | 3 | 4 | 5, ActivityColor>;

  /* ---- Character Bống ----
     Not part of Foundations — Bống's own art palette, carried over
     from v1 unchanged. */
  charSkin: string;
  charSkinShade: string;
  charSkinHi: string;
  charMouth: string;
  charBlush: string;
  charHair: string;
  charEyes: string;
  tear: string;

  /* ---- Onesie palette — also outside Foundations, carried over ---- */
  onesieOrange: string;
  onesieSage: string;
  onesieCream: string;
  onesieLavender: string;
}

/* Bống and the onesies are art, not system colour: one copy, both modes. */
const character = {
  charSkin: '#FBE0CB',
  charSkinShade: '#F2C9A7',
  charSkinHi: '#FFF0E2',
  charMouth: '#B85450',
  charBlush: '#F19F8B',
  charHair: '#2A1A14',
  charEyes: '#2A1A14',
  tear: '#A8C8D8',
  onesieOrange: '#D87242',
  onesieSage: '#9CB888',
  onesieCream: '#E8D4B5',
  onesieLavender: '#B5A8C4',
} as const;

/* leap/1..5 does not change between modes. Every step is light enough
   that text/primary out-contrasts white on it, so the ink is constant. */
const leapRamp = { 1: '#07C496', 2: '#7CE2BD', 3: '#F2BE3A', 4: '#EF8C0F', 5: '#F2646C' } as const;
const leapInk = { 1: '#222222', 2: '#222222', 3: '#222222', 4: '#222222', 5: '#222222' } as const;

const lightColors: ThemeColors = {
  bgCanvas: '#FAFAFA',
  bgBase: '#FFFFFF',
  bgElevated: '#FFFFFF',
  bgSurface: '#F5F5F5',
  bgSunken: '#F5F5F5',
  bgInverse: '#222222',
  bgDisabled: '#E7E7E7',
  bgAccentSoft: '#FFF0F0',

  textPrimary: '#222222',
  textSecondary: '#6B6B6B',
  textMuted: '#A3A3A3',
  textOnAccent: '#FFFFFF',
  textBrand: '#E5565D',
  textAi: '#7259CF',
  textSuccess: '#099D78',
  textWarning: '#CFA101',
  textDanger: '#B42318',

  accentPrimary: '#F2646C',
  accentHover: '#E5565D',
  accentSoftBg: '#FFE4E5',
  glowPeach: '#FFD6C2',
  glowPink: '#FFBDBE',

  success: '#07C496',
  warning: '#CFA101',
  danger: '#B42318',
  successSoft: '#E3FDF2',
  warningSoft: '#FEF5E0',
  dangerSoft: '#FFF1F0',

  gradientHero: ['#FFD6C2', '#F2646C'],
  textOnHero: '#FFFFFF',

  borderSubtle: '#E7E7E7',
  borderDefault: '#E7E7E7',
  borderStrong: '#A3A3A3',
  borderFocus: '#F2646C',
  borderAi: '#8A6EE2',

  iconPrimary: '#222222',
  iconSecondary: '#6B6B6B',
  iconBrand: '#E5565D',
  iconAi: '#7259CF',

  ai: '#9B82F0',
  aiSubtle: '#F6F4FF',
  aiTonal: '#E3DEFF',

  activity: {
    feed: { bg: '#FEF4EB', fg: '#EF8C0F' },
    sleep: { bg: '#F0F7FE', fg: '#2288E8' },
    diaper: { bg: '#E3FDF2', fg: '#099D78' },
    growth: { bg: '#FEF5E0', fg: '#CFA101' },
  },

  intensityCell: {
    1: { bg: '#E3FDF2', fg: '#099D78' },
    2: { bg: '#FEF5E0', fg: '#CFA101' },
    3: { bg: leapRamp[3], fg: '#222222' },
    4: { bg: leapRamp[4], fg: '#FFFFFF' },
    5: { bg: leapRamp[5], fg: '#FFFFFF' },
  },

  intensity: leapRamp,
  intensityInk: leapInk,
  ...character,
};

const darkColors: ThemeColors = {
  bgCanvas: '#141414',
  bgBase: '#141414',
  bgElevated: '#222222',
  bgSurface: '#333333',
  bgSunken: '#141414',
  bgInverse: '#F5F5F5',
  bgDisabled: '#2A2A2A',
  bgAccentSoft: '#2E2223',

  textPrimary: '#F5F5F5',
  textSecondary: '#A3A3A3',
  textMuted: '#6B6B6B',
  textOnAccent: '#FFFFFF',
  textBrand: '#FF7376',
  textAi: '#CBC1FF',
  textSuccess: '#07C496',
  textWarning: '#CFA101',
  textDanger: '#F97066',

  accentPrimary: '#F2646C',
  accentHover: '#E5565D',
  accentSoftBg: '#2E2223',
  glowPeach: '#2C2218',
  glowPink: '#2E2223',

  success: '#07C496',
  warning: '#CFA101',
  danger: '#F97066',
  successSoft: '#112921',
  warningSoft: '#28230F',
  dangerSoft: '#3A2220',

  gradientHero: ['#E5565D', '#F2646C'],
  textOnHero: '#FFFFFF',

  borderSubtle: '#3B3B3B',
  borderDefault: '#3B3B3B',
  borderStrong: '#6B6B6B',
  borderFocus: '#F2646C',
  borderAi: '#CBC1FF',

  iconPrimary: '#F5F5F5',
  iconSecondary: '#A3A3A3',
  iconBrand: '#FF7376',
  iconAi: '#CBC1FF',

  ai: '#9B82F0',
  aiSubtle: '#242134',
  aiTonal: '#493D74',

  activity: {
    feed: { bg: '#302012', fg: '#EF8C0F' },
    sleep: { bg: '#172535', fg: '#5FACFE' },
    diaper: { bg: '#112921', fg: '#07C496' },
    growth: { bg: '#28230F', fg: '#CFA101' },
  },

  intensityCell: {
    1: { bg: '#112921', fg: '#07C496' },
    2: { bg: '#28230F', fg: '#CFA101' },
    3: { bg: leapRamp[3], fg: '#222222' },
    4: { bg: leapRamp[4], fg: '#FFFFFF' },
    5: { bg: leapRamp[5], fg: '#FFFFFF' },
  },

  intensity: leapRamp,
  intensityInk: leapInk,
  ...character,
};

/* Radii — Figma: data 4 · sm 8 · card 16 · xl 24 · sheet 32 · pill.
   md stays 16 because that is Figma's card radius and 20 call sites
   already mean "card". */
export const radii = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, full: 9999 } as const;

/* Spacing — Figma's scale, plus the two layout constants the Foundations
   frame states in words: screen margin 20, card padding 20. */
export const spacing = {
  s0: 2, s1: 4, s2: 8, s3: 12, s4: 16, s5: 20,
  s6: 24, s8: 32, s10: 40, s12: 48, s14: 56, s20: 80,
  screenMargin: 20,
  cardPadding: 20,
  cardGap: 16,
} as const;

/* Shadows.
   Figma defines four: shadow/card, shadow/float, shadow/fab, shadow/sheet.
   The numeric 1..4 levels are kept so existing call sites compile; they
   resolve onto card and float, because Foundations has no finer ladder
   than those two for content. Dark has no Figma definition, so it keeps
   v1's treatment: plain black, raised opacity, since a near-transparent
   warm grey is invisible on #141414. */
export type Shadows = {
  1: ViewStyle; 2: ViewStyle; 3: ViewStyle; 4: ViewStyle;
  card: ViewStyle; float: ViewStyle; fab: ViewStyle; sheet: ViewStyle;
};

function shadowsFor(mode: ThemeMode): Shadows {
  const dark = mode === 'dark';
  const ink = dark ? '#000000' : '#232323';
  const card: ViewStyle = {
    shadowColor: ink, shadowOffset: { width: 0, height: 8 },
    shadowOpacity: dark ? 0.4 : 0.04, shadowRadius: 32, elevation: 2,
  };
  const float: ViewStyle = {
    shadowColor: ink, shadowOffset: { width: 0, height: 8 },
    shadowOpacity: dark ? 0.45 : 0.08, shadowRadius: 28, elevation: 8,
  };
  const fab: ViewStyle = {
    shadowColor: dark ? '#000000' : '#F2646C', shadowOffset: { width: 0, height: 8 },
    shadowOpacity: dark ? 0.5 : 0.35, shadowRadius: 20, elevation: 10,
  };
  const sheet: ViewStyle = {
    shadowColor: '#000000', shadowOffset: { width: 0, height: -4 },
    shadowOpacity: dark ? 0.4 : 0.12, shadowRadius: 24, elevation: 16,
  };
  return { 1: card, 2: card, 3: float, 4: float, card, float, fab, sheet };
}

export interface Theme {
  mode: ThemeMode;
  colors: ThemeColors;
  radii: typeof radii;
  spacing: typeof spacing;
  shadows: Shadows;
}

export function makeTheme(mode: ThemeMode): Theme {
  return {
    mode,
    colors: mode === 'dark' ? darkColors : lightColors,
    radii,
    spacing,
    shadows: shadowsFor(mode),
  };
}

/* ---------- Fonts ----------
   @expo-google-fonts exposes one family name per weight, so a numeric
   fontWeight (+ serif flag) has to be mapped to a loaded family.

   Fraunces is always 400. Every Fraunces style in Foundations — the 40,
   34, 22 and 17pt headings and Bống's voice — is weight 400, so asking
   for a heavier serif is asking for something the design does not have.
   That is why headings in v1 read heavier than the Figma screens. Inter
   keeps its full ladder. */
export function fontFamily(weight?: TextStyle['fontWeight'], serif?: boolean): string {
  if (serif) return 'Fraunces_400Regular';
  const n = typeof weight === 'number' ? weight : parseInt((weight as string) || '400', 10) || 400;
  const suffix = n >= 700 ? '700Bold' : n >= 600 ? '600SemiBold' : n >= 500 ? '500Medium' : '400Regular';
  return `Inter_${suffix}`;
}
