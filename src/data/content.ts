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
