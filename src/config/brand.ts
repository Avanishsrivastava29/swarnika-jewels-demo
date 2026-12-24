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
};

const colors = {
  /** Deep maroon: headers, primary buttons, scheme card */
  primary: '#5B1A2E',
  primaryPressed: '#47131F',
  /** Very light maroon tint for selected chips and soft panels */
  primarySoft: '#F4E8EA',
  /** Gold: accents only (lines, icons, highlights). Never large fills or gradients. */
  accent: '#B8893B',
  /** Light gold tint for soft panels */
  accentSoft: '#F5ECDC',
  /** Lighter gold that stays readable on the maroon background */
  accentOnPrimary: '#E6C68E',
  /** Ivory page background */
  background: '#FBF7F0',
  /** Cards and inputs */
  surface: '#FFFFFF',
  /** Panels behind jewellery artwork */
  surfaceAlt: '#F4EDE2',
  /** Main text */
  text: '#2A1D1A',
  /** Secondary text (passes WCAG AA on ivory and white) */
  textMuted: '#695852',
  /** Text on maroon */
  textOnPrimary: '#FBF7F0',
  border: '#E4D9C7',
  success: '#2F6B47',
  successSoft: '#E4F0E7',
  danger: '#A3372C',
  dangerSoft: '#F8E4E0',
  warning: '#8A5A10',
  warningSoft: '#F7EBD5',
} as const;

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
  },

  stores: [
    {
      id: 'lucknow',
      name: 'Hazratganj showroom',
      city: 'Lucknow',
      address: 'Shop 12, Chandan Arcade, Hazratganj, Lucknow 226001',
      hours: 'Open daily, 11:00 AM to 8:30 PM',
      phone: '+91 00000 00001',
    },
    {
      id: 'varanasi',
      name: 'Sigra showroom',
      city: 'Varanasi',
      address: 'Ground floor, Kamal Plaza, Sigra Road, Varanasi 221010',
      hours: 'Open daily, 11:00 AM to 8:00 PM',
      phone: '+91 00000 00002',
    },
    {
      id: 'kanpur',
      name: 'Swaroop Nagar showroom',
      city: 'Kanpur',
      address: '14 Neelkanth Complex, Swaroop Nagar, Kanpur 208002',
      hours: 'Open daily, 11:30 AM to 8:30 PM',
      phone: '+91 00000 00003',
    },
  ] satisfies StoreLocation[],

  /** Short code printed on receipts, account numbers and booking references */
  code: 'SWJ',
} as const;

export type Brand = typeof brand;
