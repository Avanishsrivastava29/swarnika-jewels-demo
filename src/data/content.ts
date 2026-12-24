import type { Offer } from '@/lib/types';

/** Home screen offer banners. Invented for the demo. */
export const OFFERS: Offer[] = [
  {
    id: 'bangle-week',
    eyebrow: 'This week',
    title: 'Bangle Week',
    body: '25% off making charges on all bangles. Offer applied at the showroom.',
    cta: 'See bangles',
    link: { pathname: '/shop', params: { category: 'Bangles' } },
    motif: 'bangle',
  },
  {
    id: 'start-saving',
    eyebrow: 'Savings scheme',
    title: 'Start with ₹1,000 a month',
    body: 'Join Swarna Monthly and pay no making charge, up to 12%, when you buy.',
    cta: 'View scheme',
    link: { pathname: '/scheme/swarna-monthly' },
    motif: 'lotus',
  },
  {
    id: 'gift-coins',
    eyebrow: 'Gifting',
    title: 'Gold coins from 5 g',
    body: '24K coins priced at today’s rate, packed and sealed.',
    cta: 'See coins',
    link: { pathname: '/shop', params: { category: 'Coins' } },
    motif: 'coins',
  },
];

export const ONBOARDING_SLIDES = [
  {
    key: 'rates',
    title: 'Live gold rates',
    body: 'See today’s 24K, 22K, 18K and silver rates, updated by the showroom every morning.',
  },
  {
    key: 'save',
    title: 'Save a little every month',
    body: 'Pay a fixed amount each month. Every payment is turned into grams of gold at that day’s rate.',
  },
  {
    key: 'buy',
    title: 'Buy the jewellery you love',
    body: 'Use your savings at any of our showrooms, with no making charge up to 12% on the gold you saved.',
  },
] as const;

export const FAQS: { q: string; a: string }[] = [
  {
    q: 'How is my gold calculated?',
    a: 'Each instalment is divided by that day’s 22K gold rate per gram. The result is rounded down to 3 decimals and added to your account. Earlier instalments never change, even when the rate does.',
  },
  {
    q: 'Can I pay before the due date?',
    a: 'Yes. Pay now pays your next instalment straight away, at today’s rate.',
  },
  {
    q: 'What if I miss an instalment?',
    a: 'You can still pay it from the app or at the showroom. If it is more than 30 days late, the scheme benefit applies only to the gold saved until then.',
  },
  {
    q: 'Can I pay in cash at the showroom?',
    a: 'Yes. Our staff record the payment and it appears in your passbook immediately, with a receipt.',
  },
  {
    q: 'When can I use my savings?',
    a: 'After your 11th instalment, visit any showroom and choose your jewellery. Your saved grams are adjusted in the bill.',
  },
  {
    q: 'Can I take my savings as cash?',
    a: 'No. Savings can only be used to buy jewellery from our showrooms.',
  },
  {
    q: 'Why do you need my PAN?',
    a: 'PAN-based KYC is needed to open a savings account with us. Your details are stored safely and never shown in full.',
  },
  {
    q: 'What is a nominee?',
    a: 'Your nominee is the person who can claim your saved gold if something happens to you. You can change your nominee in your profile.',
  },
  {
    q: 'Is this app real?',
    a: 'This is a demo with invented data. No real payments, SMS or bookings are made.',
  },
];

export const APP_TERMS: { title: string; body: string }[] = [
  {
    title: 'About this demo',
    body: 'This app is a demonstration with invented names, rates, prices and customers. No real payments, SMS messages or bookings are made, and nothing you enter leaves this phone.',
  },
  {
    title: 'Gold rates',
    body: 'Rates are set by the showroom each morning and may change during the day. The rate on your receipt is the rate used for that payment.',
  },
  {
    title: 'Savings schemes',
    body: 'Each scheme has its own terms, shown on the scheme page before you join. Savings can be used only to buy jewellery and cannot be withdrawn as cash.',
  },
  {
    title: 'Prices',
    body: 'Jewellery prices are calculated from today’s rate, weight, making charge, stone charge and GST. The final price is confirmed at the showroom after weighing.',
  },
  {
    title: 'Your data',
    body: 'In the real app, your details are used only to manage your account and are never sold. You can ask us to delete your account at any time.',
  },
];

/** "About us" page. Invented history for the demo; replace with the jeweller's own story. */
export const ABOUT_PARAGRAPHS: string[] = [
  'Swarnika Jewels began in 1998 as a small family showroom in Hazratganj, Lucknow. Our founders believed that buying gold should feel as trustworthy as visiting a family friend, and that belief still guides every counter we run.',
  'Today we have showrooms in Lucknow, Varanasi and Kanpur. Every piece we sell is BIS hallmarked with a HUID number, and every bill shows the gold rate, weight, making charge and GST line by line.',
  'Our savings plans began so that families could plan weddings and festivals without strain. A little every month, turned into grams at that day’s rate, adds up to the jewellery you have been dreaming of.',
  'Thank you for trusting us with your gold. We look forward to welcoming you at a showroom near you.',
];

/** Languages offered in the language picker. The demo itself is in English. */
export const LANGUAGES: { code: string; label: string; native: string }[] = [
  { code: 'en', label: 'English', native: 'English' },
  { code: 'hi', label: 'Hindi', native: 'हिन्दी' },
  { code: 'ur', label: 'Urdu', native: 'اردو' },
];

/** Topics offered on the Customer care forms */
export const FEEDBACK_TOPICS: Record<'suggestion' | 'issue', string[]> = {
  suggestion: ['The app', 'Savings plans', 'Jewellery designs', 'Showroom service', 'Something else'],
  issue: ['A payment', 'My plan or passbook', 'Login or OTP', 'A store visit', 'Something else'],
};

/** The pop-up shown once each time the app is opened */
export const LAUNCH_PROMO = {
  eyebrow: 'Before you buy jewellery,',
  title: 'check today’s rate',
  body: 'Every bill shows the gold rate, weight, making charge and GST, line by line.',
  cta: 'See today’s rate',
  link: { pathname: '/rates' },
} as const;
