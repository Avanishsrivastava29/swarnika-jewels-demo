/**
 * BRANDING — the only file you need to edit to rebrand the app for another jeweller.
 *
 * "Swarnika Jewels" is an invented placeholder name. Change it before showing a client.
 * Do not copy the name, logo, images or text of any real jeweller.
 *
 * This file is plain data (no React imports) so that app.config.ts can read it too.
 * The logo is SVG markup returned by `logoSvg`; <BrandLogo /> in src/components renders it.
 */

export type StoreLocation = {
  id: string;
  name: string;
  city: string;
  address: string;
  hours: string;
  /** Clearly fake number for the demo. Replace with the real store number. */
  phone: string;
  /** Approximate city-centre location, used for "Directions" */
  latitude: number;
  longitude: number;
  /** Position of the pin on the drawn map in the Stores tab, from 0 to 1 across and down */
  mapX: number;
  mapY: number;
};

/** Colours every theme shares: white pages, black outlines, text and status colours */
const neutrals = {
  /** Page background */
  background: '#FFFFFF',
  /** Cards and inputs */
  surface: '#FFFFFF',
  /** Panels behind jewellery artwork, unselected chips */
  surfaceAlt: '#F2F2F2',
  /** Outlines and the hard shadow under cards, buttons and inputs */
  ink: '#000000',
  /** Main text */
  text: '#111111',
  /** Secondary text (passes WCAG AA on white) */
  textMuted: '#5C5C5C',
  /** Text on the primary colour */
  textOnPrimary: '#FFFFFF',
  /** Thin dividers between list rows */
  border: '#E3E3E3',
  success: '#1E7B45',
  successSoft: '#E3F3E8',
  danger: '#B3261E',
  dangerSoft: '#FBE4E2',
  warning: '#8A5A10',
  warningSoft: '#FBF0D9',
} as const;

/**
 * Ready-made colour themes. Pick one with ACTIVE_THEME below, or copy one and change it.
 * primary: buttons, prices, selected chips, links. accent: small gold details only.
 */
const THEMES = {
  /** Deep maroon and gold, from the original brief */
  maroon: {
    primary: '#5B1A2E',
    primaryPressed: '#47131F',
    primaryDisabled: '#A98C95',
    primarySoft: '#F4E8EA',
    accent: '#B8893B',
    accentSoft: '#F5ECDC',
    accentOnPrimary: '#E6C68E',
    /** Soft wash behind the Profile and Customer care tabs (top to bottom) */
    wash: ['#F6F2EC', '#F1E1E5', '#F4E8D4', '#FFFFFF'],
    /** Ring around the collection circles on Home (start to end) */
    storyRing: ['#D9A441', '#7A2640'],
  },
  /** Bright crimson, as in the reference screenshots */
  crimson: {
    primary: '#910729',
    primaryPressed: '#6F0520',
    primaryDisabled: '#C78394',
    primarySoft: '#F8E7EB',
    accent: '#C8912E',
    accentSoft: '#FBF1DE',
    accentOnPrimary: '#F2D08F',
    wash: ['#F4F2F3', '#F6D3EA', '#F8D3CF', '#FFFFFF'],
    storyRing: ['#F2A33A', '#D6246E'],
  },
  /** Emerald green and gold */
  emerald: {
    primary: '#0E5A46',
    primaryPressed: '#0A4536',
    primaryDisabled: '#8DB2A7',
    primarySoft: '#E3F1EC',
    accent: '#C8912E',
    accentSoft: '#FBF1DE',
    accentOnPrimary: '#F2D08F',
    wash: ['#F2F6F4', '#DCEFE6', '#F5EAD3', '#FFFFFF'],
    storyRing: ['#E8B04A', '#0E8A6A'],
  },
} as const;

export type ThemeName = keyof typeof THEMES;

/** The colour theme the app uses. Change this one word to recolour the whole app. */
export const ACTIVE_THEME: ThemeName = 'maroon';

const colors = { ...neutrals, ...THEMES[ACTIVE_THEME] };

/** All themes, for the icon generator and the theme preview */
export const themeColors = (name: ThemeName) => ({ ...neutrals, ...THEMES[name] });

export type BrandColors = typeof colors;

export const brand = {
  name: 'Swarnika Jewels',
  /** Used where space is tight, such as the home header */
  shortName: 'Swarnika',
  tagline: 'Save in gold, a little every month',

  colors,

  /**
   * The logo as SVG markup. Replace the <svg> below with the jeweller's own logo.
   * `mark` is the background disc and `accent` the artwork, so the logo works on
   * ivory (maroon disc) and on maroon (ivory disc) without a second file.
   */
  logoSvg: (mark: string = colors.primary, accent: string = colors.accent): string => `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <circle cx="32" cy="32" r="31" fill="${mark}"/>
  <circle cx="32" cy="32" r="26.5" fill="none" stroke="${accent}" stroke-width="1.4"/>
  <path d="M32 14.5 C37.6 21.5 37.6 32.5 32 40.5 C26.4 32.5 26.4 21.5 32 14.5 Z" fill="${accent}"/>
  <path d="M32 20.5 V35.5" stroke="${mark}" stroke-width="1.2" stroke-linecap="round"/>
  <path d="M29.6 41.6 C22.2 40.2 17.2 33.8 16.6 25.6 C23.6 27.2 28.6 33.2 29.6 41.6 Z" fill="${accent}"/>
  <path d="M34.4 41.6 C41.8 40.2 46.8 33.8 47.4 25.6 C40.4 27.2 35.4 33.2 34.4 41.6 Z" fill="${accent}"/>
  <path d="M20 46.4 H44" stroke="${accent}" stroke-width="2" stroke-linecap="round"/>
  <path d="M25.5 50.4 H38.5" stroke="${accent}" stroke-width="1.4" stroke-linecap="round"/>
</svg>`,

  contact: {
    /** Clearly fake numbers for the demo */
    phone: '+91 00000 00000',
    /** Country code + number, digits only, as WhatsApp expects */
    whatsapp: '910000000000',
    email: 'care@swarnika.example',
    address: 'Head office: 3rd floor, Chandan Arcade, Hazratganj, Lucknow 226001',
    /** Customer care hours */
    hours: 'Mon–Sat 9:30 AM to 6:30 PM',
  },

  /** Social pages. Placeholders for the demo: they show a message instead of opening a site. */
  social: [
    { id: 'facebook', label: 'Facebook' },
    { id: 'instagram', label: 'Instagram' },
    { id: 'youtube', label: 'YouTube' },
  ],

  stores: [
    {
      id: 'lucknow',
      name: 'Hazratganj showroom',
      city: 'Lucknow',
      address: 'Shop 12, Chandan Arcade, Hazratganj, Lucknow 226001',
      hours: 'Open daily, 11:00 AM to 8:30 PM',
      phone: '+91 00000 00001',
      latitude: 26.8506,
      longitude: 80.9462,
      mapX: 0.46,
      mapY: 0.3,
    },
    {
      id: 'varanasi',
      name: 'Sigra showroom',
      city: 'Varanasi',
      address: 'Ground floor, Kamal Plaza, Sigra Road, Varanasi 221010',
      hours: 'Open daily, 11:00 AM to 8:00 PM',
      phone: '+91 00000 00002',
      latitude: 25.3176,
      longitude: 82.9739,
      mapX: 0.8,
      mapY: 0.72,
    },
    {
      id: 'kanpur',
      name: 'Swaroop Nagar showroom',
      city: 'Kanpur',
      address: '14 Neelkanth Complex, Swaroop Nagar, Kanpur 208002',
      hours: 'Open daily, 11:30 AM to 8:30 PM',
      phone: '+91 00000 00003',
      latitude: 26.4499,
      longitude: 80.3319,
      mapX: 0.24,
      mapY: 0.44,
    },
  ] satisfies StoreLocation[],

  /** Short code printed on receipts, account numbers and booking references */
  code: 'SWJ',
} as const;

export type Brand = typeof brand;
