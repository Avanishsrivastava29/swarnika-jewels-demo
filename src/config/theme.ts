import { brand } from './brand';

/**
 * Design tokens. Colours come from brand.ts, so rebranding there restyles the app.
 * Look: white pages, black-outlined cards and buttons with a hard offset shadow, crimson actions.
 * Sizes stay generous: many customers are older.
 */
export const colors = brand.colors;

/** Font family names, as registered in app/_layout.tsx */
export const fonts = {
  /** Serif, for plan names and display text */
  serif: 'CormorantGaramond_700Bold',
  serifSemi: 'CormorantGaramond_600SemiBold',
  body: 'Roboto_400Regular',
  medium: 'Roboto_500Medium',
  semibold: 'Roboto_600SemiBold',
  bold: 'Roboto_700Bold',
  boldItalic: 'Roboto_700Bold_Italic',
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
  lg: 14,
  xl: 20,
  pill: 999,
} as const;

/** Offset of the hard black shadow under cards, buttons and inputs */
export const shadowOffset = 3;
/** Outline width of cards, buttons and inputs */
export const outline = 1.5;

/** Minimum height for anything tappable */
export const tapTarget = 50;

/** Text styles. Titles and text use the sans-serif; plan names use the serif. */
export const type = {
  /** Plan name on its detail page, e.g. SWARNA MONTHLY */
  display: { fontFamily: fonts.serifSemi, fontSize: 36, lineHeight: 42, color: colors.text },
  /** Big page title, e.g. "Our Plans" */
  title: { fontFamily: fonts.bold, fontSize: 26, lineHeight: 32, color: colors.text },
  heading: { fontFamily: fonts.bold, fontSize: 19, lineHeight: 25, color: colors.text },
  subheading: { fontFamily: fonts.bold, fontSize: 17, lineHeight: 23, color: colors.text },
  body: { fontFamily: fonts.body, fontSize: 16, lineHeight: 23, color: colors.text },
  bodyStrong: { fontFamily: fonts.medium, fontSize: 16, lineHeight: 23, color: colors.text },
  small: { fontFamily: fonts.body, fontSize: 14, lineHeight: 20, color: colors.textMuted },
  smallStrong: { fontFamily: fonts.medium, fontSize: 14, lineHeight: 20, color: colors.text },
  label: { fontFamily: fonts.medium, fontSize: 13, lineHeight: 18, color: colors.textMuted },
  number: { fontFamily: fonts.bold, fontSize: 24, lineHeight: 30, color: colors.text },
  numberSmall: { fontFamily: fonts.bold, fontSize: 18, lineHeight: 24, color: colors.text },
  /** Plan names on cards and the Schemes banner */
  serif: { fontFamily: fonts.serifSemi, fontSize: 28, lineHeight: 34, color: colors.text },
} as const;

export type TypeVariant = keyof typeof type;

/**
 * Black outline with thicker right and bottom edges: a light stand-in for the hard shadow,
 * for simple boxes (time slots, list items) that do not use <Raised>.
 */
export const hardEdge = {
  borderWidth: outline,
  borderRightWidth: 3,
  borderBottomWidth: 3,
  borderColor: colors.ink,
} as const;
