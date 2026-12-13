/**
 * Bloom design tokens.
 *
 * Everything visual comes from here: colour, type, spacing, radii and
 * elevation. Components never hard-code a hex value or a font size, so a
 * rebrand or a contrast fix is a change in one file.
 *
 * Direction: warm and feminine — blush pages, a raspberry brand colour,
 * flat raspberry hero cards for the one number that matters (no gradients),
 * blush tints for supporting data, generous radii and floating surfaces.
 * Cycle phases use pastel rose, sage, peach and lilac, distinct enough from
 * the brand colour for the calendar to read at a glance.
 *
 * This file has no React Native imports on purpose — `scripts/check-contrast`
 * loads it in plain Node to prove every text/background pairing meets WCAG AA.
 */

export type Phase = 'menstrual' | 'follicular' | 'ovulatory' | 'luteal';

export interface PhaseColors {
  /** Marks, rings and icons. */
  solid: string;
  /** Tinted backgrounds (cards, calendar fills). */
  soft: string;
  /** Text placed on `soft`. */
  onSoft: string;
  /** Text placed on `solid` (e.g. a logged period day in the calendar). */
  onSolid: string;
}

export interface Colors {
  background: string;
  surface: string;
  surfaceMuted: string;
  border: string;
  borderStrong: string;
  ink: string;
  inkMuted: string;
  inkSubtle: string;
  primary: string;
  primaryPressed: string;
  onPrimary: string;
  primarySoft: string;
  onPrimarySoft: string;
  /** Hero cards use heroStart as a solid fill; heroEnd is an accent (e.g. welcome waves). */
  heroStart: string;
  heroEnd: string;
  onHero: string;
  onHeroMuted: string;
  /** Four neighbouring pinks for icon circles, so a row of shortcuts isn't one flat tone. Icons use onPinks. */
  pinks: [string, string, string, string];
  onPinks: string;
  /** Supporting cards use tintStart as a solid fill. */
  tintStart: string;
  tintEnd: string;
  focus: string;
  success: string;
  successSoft: string;
  warning: string;
  warningSoft: string;
  onWarningSoft: string;
  danger: string;
  dangerSoft: string;
  onDangerSoft: string;
  overlay: string;
  shadow: string;
  /** Track of a switch that is off. */
  switchOff: string;
  phase: Record<Phase, PhaseColors>;
}

export const lightColors: Colors = {
  background: '#FFF3F7',
  surface: '#FFFFFF',
  surfaceMuted: '#FFE8F0',
  border: '#F9D6E3',
  borderStrong: '#A87389',
  ink: '#34121F',
  inkMuted: '#6E4355',
  inkSubtle: '#7F5265',
  primary: '#BC2766',
  primaryPressed: '#98194F',
  onPrimary: '#FFFFFF',
  primarySoft: '#FFD6E5',
  onPrimarySoft: '#85164A',
  heroStart: '#A51E5A',
  heroEnd: '#BA336C',
  onHero: '#FFFFFF',
  onHeroMuted: '#FFE6EF',
  pinks: ['#FFC2D4', '#FFD0E3', '#F9CDEB', '#FFDAD6'],
  onPinks: '#85164A',
  tintStart: '#FFDBE8',
  tintEnd: '#FFEDF3',
  focus: '#BC2766',
  success: '#2F7A4E',
  successSoft: '#E1F1E7',
  warning: '#8A5200',
  warningSoft: '#FDEFE0',
  onWarningSoft: '#6B3F00',
  danger: '#B42318',
  dangerSoft: '#FDE7E4',
  onDangerSoft: '#8F1B12',
  overlay: 'rgba(45, 26, 36, 0.45)',
  shadow: '#8A2451',
  switchOff: '#EDC9D7',
  phase: {
    menstrual: { solid: '#D02A52', soft: '#FFDDE4', onSoft: '#8E1F3C', onSolid: '#FFFFFF' },
    follicular: { solid: '#3E7A63', soft: '#E3F2EC', onSoft: '#2A5A47', onSolid: '#FFFFFF' },
    ovulatory: { solid: '#A85A18', soft: '#FDEBDD', onSoft: '#7A3E0C', onSolid: '#FFFFFF' },
    luteal: { solid: '#7A5BB5', soft: '#EFE8FA', onSoft: '#55388F', onSolid: '#FFFFFF' },
  },
};

export const darkColors: Colors = {
  background: '#1B0A12',
  surface: '#2A121D',
  surfaceMuted: '#3B1A29',
  border: '#512438',
  borderStrong: '#B07F95',
  ink: '#FFEFF5',
  inkMuted: '#E6C3D1',
  inkSubtle: '#C9A0B1',
  primary: '#FF9AC0',
  primaryPressed: '#FFB8D3',
  onPrimary: '#3A0D24',
  primarySoft: '#541D39',
  onPrimarySoft: '#FFD3E3',
  heroStart: '#8C1D50',
  heroEnd: '#A52C64',
  onHero: '#FFFFFF',
  onHeroMuted: '#FFDCE9',
  pinks: ['#6B2140', '#5E2245', '#57244F', '#642A30'],
  onPinks: '#FFD9E6',
  tintStart: '#431829',
  tintEnd: '#30121E',
  focus: '#FF9AC0',
  success: '#6CC58D',
  successSoft: '#16301F',
  warning: '#F0AE6A',
  warningSoft: '#3B2814',
  onWarningSoft: '#FAD6AE',
  danger: '#FF8A80',
  dangerSoft: '#3D1714',
  onDangerSoft: '#FFC4BE',
  overlay: 'rgba(0, 0, 0, 0.6)',
  shadow: '#000000',
  switchOff: '#5E3447',
  phase: {
    menstrual: { solid: '#F27A94', soft: '#42192A', onSoft: '#FFC6D3', onSolid: '#1C0A10' },
    follicular: { solid: '#7CC7AA', soft: '#17302A', onSoft: '#B2E6D2', onSolid: '#0B1A15' },
    ovulatory: { solid: '#F0AE6A', soft: '#3B2814', onSoft: '#FAD6AE', onSolid: '#201205' },
    luteal: { solid: '#B9A1F0', soft: '#2A2142', onSoft: '#DCD0FA', onSolid: '#160F28' },
  },
};

/**
 * Pairs that must reach 4.5:1 (normal text) — checked by scripts/check.mjs.
 * Each entry is [foreground key, background key].
 */
export const TEXT_PAIRS: [keyof Colors, keyof Colors][] = [
  ['ink', 'background'],
  ['ink', 'surface'],
  ['ink', 'surfaceMuted'],
  ['ink', 'tintStart'],
  ['ink', 'tintEnd'],
  ['primary', 'tintStart'],
  ['onPinks', 'primarySoft'],
  ['inkMuted', 'background'],
  ['inkMuted', 'surface'],
  ['inkMuted', 'surfaceMuted'],
  ['inkMuted', 'tintStart'],
  ['inkSubtle', 'background'],
  ['inkSubtle', 'surface'],
  ['onPrimary', 'primary'],
  ['onPrimarySoft', 'primarySoft'],
  ['primary', 'background'],
  ['primary', 'surface'],
  ['onHero', 'heroStart'],
  ['onHero', 'heroEnd'],
  ['onHeroMuted', 'heroStart'],
  ['onHeroMuted', 'heroEnd'],
  ['onWarningSoft', 'warningSoft'],
  ['onDangerSoft', 'dangerSoft'],
  ['danger', 'surface'],
  ['success', 'surface'],
];

/** Non-text marks (rings, dots, borders) need 3:1 against the surface. */
export const MARK_PAIRS: [keyof Colors, keyof Colors][] = [
  ['borderStrong', 'surface'],
  ['primary', 'surface'],
];

export const fonts = {
  display: 'PlusJakartaSans_700Bold',
  displayStrong: 'PlusJakartaSans_800ExtraBold',
  displayMedium: 'PlusJakartaSans_600SemiBold',
  body: 'Inter_400Regular',
  bodyMedium: 'Inter_500Medium',
  bodySemibold: 'Inter_600SemiBold',
  /** Only for the "bloom" wordmark. */
  wordmark: 'PlayfairDisplay_600SemiBold',
} as const;

export interface TextStyleToken {
  fontFamily: string;
  fontSize: number;
  lineHeight: number;
  letterSpacing?: number;
  textTransform?: 'uppercase';
}

/**
 * The type scale. Plus Jakarta Sans — a clean geometric sans — carries
 * headlines and the big numbers; Inter carries everything you read at length.
 */
export const typeScale = {
  hero: { fontFamily: fonts.displayStrong, fontSize: 56, lineHeight: 60, letterSpacing: -2 },
  display: { fontFamily: fonts.display, fontSize: 30, lineHeight: 36, letterSpacing: -0.8 },
  title1: { fontFamily: fonts.display, fontSize: 24, lineHeight: 30, letterSpacing: -0.5 },
  title2: { fontFamily: fonts.display, fontSize: 19, lineHeight: 25, letterSpacing: -0.3 },
  title3: { fontFamily: fonts.displayMedium, fontSize: 17, lineHeight: 23, letterSpacing: -0.2 },
  headline: { fontFamily: fonts.bodySemibold, fontSize: 15, lineHeight: 21 },
  body: { fontFamily: fonts.body, fontSize: 16, lineHeight: 24 },
  bodyStrong: { fontFamily: fonts.bodyMedium, fontSize: 15, lineHeight: 22 },
  callout: { fontFamily: fonts.body, fontSize: 14, lineHeight: 20 },
  footnote: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18 },
  caption: { fontFamily: fonts.bodyMedium, fontSize: 12, lineHeight: 16 },
  eyebrow: {
    fontFamily: fonts.bodyMedium,
    fontSize: 13,
    lineHeight: 18,
  },
} satisfies Record<string, TextStyleToken>;

export type TypeVariant = keyof typeof typeScale;

/** 4-point spacing grid. `gutter` is the horizontal page margin. */
export const space = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 48,
  gutter: 20,
} as const;

export const radii = {
  sm: 12,
  md: 18,
  lg: 26,
  xl: 34,
  pill: 999,
} as const;

/** Minimum touch target (Apple HIG 44pt, Material 48dp — we use the larger). */
export const MIN_TOUCH = 48;

export const elevation = {
  card: {
    shadowOpacity: 0.05,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  raised: {
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
} as const;

export const motion = {
  fast: 140,
  base: 220,
  slow: 360,
} as const;
