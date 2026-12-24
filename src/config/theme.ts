import { brand } from './brand';

/**
 * Design tokens. Colours come from brand.ts, so rebranding there restyles the app.
 * Sizes are generous on purpose: many customers are older.
 */
export const colors = brand.colors;

/** Font family names, as registered in app/_layout.tsx */
export const fonts = {
  heading: 'CormorantGaramond_700Bold',
  headingSemi: 'CormorantGaramond_600SemiBold',
  body: 'Mukta_400Regular',
  medium: 'Mukta_500Medium',
  semibold: 'Mukta_600SemiBold',
  bold: 'Mukta_700Bold',
} as const;

export const space = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
  xxxl: 40,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  pill: 999,
} as const;

/** Minimum height for anything tappable */
export const tapTarget = 52;

/** Text styles. Headings use the serif, everything else the sans-serif. */
export const type = {
  display: { fontFamily: fonts.heading, fontSize: 34, lineHeight: 40, color: colors.text },
  title: { fontFamily: fonts.heading, fontSize: 28, lineHeight: 34, color: colors.text },
  heading: { fontFamily: fonts.heading, fontSize: 23, lineHeight: 29, color: colors.text },
  subheading: { fontFamily: fonts.semibold, fontSize: 18, lineHeight: 24, color: colors.text },
  body: { fontFamily: fonts.body, fontSize: 17, lineHeight: 25, color: colors.text },
  bodyStrong: { fontFamily: fonts.semibold, fontSize: 17, lineHeight: 25, color: colors.text },
  small: { fontFamily: fonts.body, fontSize: 15, lineHeight: 21, color: colors.textMuted },
  smallStrong: { fontFamily: fonts.semibold, fontSize: 15, lineHeight: 21, color: colors.text },
  label: { fontFamily: fonts.medium, fontSize: 15, lineHeight: 20, color: colors.textMuted },
  number: { fontFamily: fonts.bold, fontSize: 26, lineHeight: 32, color: colors.text },
  numberSmall: { fontFamily: fonts.bold, fontSize: 19, lineHeight: 25, color: colors.text },
} as const;

export type TypeVariant = keyof typeof type;
