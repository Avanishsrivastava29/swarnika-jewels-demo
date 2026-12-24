import type { Scheme } from '@/lib/types';

/** Scheme definitions. Text is invented for the demo; final terms are set by the jeweller. */
export const SCHEMES: Scheme[] = [
  {
    id: 'swarna-monthly',
    name: 'Swarna Monthly',
    kind: 'monthly',
    instalmentLabel: '₹1,000 to ₹50,000 a month',
    minInstalment: 1000,
    maxInstalment: 50000,
    step: 500,
    durationMonths: 11,
    durationLabel: '11 months',
    benefit: 'No making charge up to 12% on the grams saved',
    cardLine: 'No making charge plan\n(11 instalments)',
    features: [
      { icon: 'making', label: 'No making charge up to 12%' },
      { icon: 'lock', label: 'Rate locked each month' },
      { icon: 'hallmark', label: 'HUID hallmarked' },
    ],
    appearance: { background: '#4A2416', art: 'Earrings', artVariant: 1 },
    summary:
      'Pay a fixed amount every month for 11 months. Each payment buys gold at that day’s 22K rate, so your savings are kept in grams.',
    howItWorks: [
      'Choose a monthly amount between ₹1,000 and ₹50,000.',
      'Each instalment is turned into grams at that day’s 22K rate and added to your account.',
      'Pay 11 instalments, one each month. Every payment appears in your passbook.',
      'After the 11th month, visit any of our showrooms and buy jewellery with the gold you have saved.',
    ],
    benefits: [
      'No making charge, up to 12%, on jewellery bought with the grams you saved',
      'Each payment is locked in at that day’s rate, so later price rises work in your favour',
      'Start from just ₹1,000 a month',
      'Redeem at any of our showrooms',
    ],
    terms: [
      'Instalments are due on the same date each month.',
      'Grams are calculated at the 22K rate on the payment date and rounded down to 3 decimals.',
      'The making charge waiver applies up to 12% and only to the grams saved in the scheme.',
      'Savings can be used only to buy jewellery, not taken as cash.',
      'If an instalment is more than 30 days late, the waiver applies only to the grams saved until then.',
      'GST is charged on the final jewellery bill as per law.',
      'One identity document (Aadhaar, Voter ID, passport or driving licence) is needed to join.',
    ],
  },
  {
    id: 'bonus-plus',
    name: 'Bonus Plus',
    kind: 'monthly',
    instalmentLabel: '₹2,000 to ₹25,000 a month',
    minInstalment: 2000,
    maxInstalment: 25000,
    step: 500,
    durationMonths: 11,
    durationLabel: '11 months',
    benefit: 'Bonus of 50% of one instalment at maturity',
    cardLine: 'Bonus at maturity\n(11 instalments)',
    features: [
      { icon: 'bonus', label: '50% instalment bonus' },
      { icon: 'lock', label: 'Rate locked each month' },
      { icon: 'hallmark', label: 'HUID hallmarked' },
    ],
    appearance: { background: '#4A1430', art: 'Necklaces', artVariant: 2 },
    summary: 'Pay every month for 11 months. At maturity we add a bonus worth half of one instalment to what you have saved.',
    howItWorks: [
      'Choose a monthly amount between ₹2,000 and ₹25,000.',
      'Each instalment is turned into grams at that day’s 22K rate.',
      'Pay all 11 instalments on time.',
      'At maturity we add a bonus worth 50% of one instalment, and you buy jewellery with the total.',
    ],
    benefits: [
      'Bonus of 50% of one instalment at maturity',
      'Each payment is locked in at that day’s rate',
      'Use your savings on any jewellery in our showrooms',
    ],
    terms: [
      'The bonus is given only when all 11 instalments are paid.',
      'The bonus is adjusted in the jewellery bill and cannot be taken as cash.',
      'Grams are calculated at the 22K rate on the payment date and rounded down to 3 decimals.',
      'GST is charged on the final jewellery bill as per law.',
      'One identity document (Aadhaar, Voter ID, passport or driving licence) is needed to join.',
    ],
  },
  {
    id: 'gold-booking',
    name: 'Gold Booking',
    kind: 'booking',
    instalmentLabel: '10% advance',
    minInstalment: 0,
    maxInstalment: 0,
    step: 0,
    durationMonths: 3,
    durationLabel: '3 months',
    benefit: 'Pay the lower of the booked rate and the purchase-day rate',
    cardLine: 'Lock today’s rate\n(10% advance)',
    features: [
      { icon: 'lock', label: 'Today’s rate locked' },
      { icon: 'calendar', label: 'Buy within 3 months' },
      { icon: 'hallmark', label: 'HUID hallmarked' },
    ],
    appearance: { background: '#5A0F1F', art: 'Bangles', artVariant: 0 },
    summary:
      'Planning a purchase in the next 3 months? Book gold at today’s rate with a 10% advance and stay protected if prices rise.',
    howItWorks: [
      'Tell our showroom team how many grams you want to book.',
      'Pay a 10% advance on the booked value at today’s rate.',
      'Buy your jewellery any time within 3 months.',
      'On purchase day, you pay the lower of the booked rate and that day’s rate.',
    ],
    benefits: [
      'Protection from price rises for 3 months',
      'If the rate falls, you still pay the lower rate',
      'Your advance is adjusted in the final bill',
    ],
    terms: [
      'Bookings are made at the showroom after a conversation with our team.',
      'The advance is adjusted against the final bill.',
      'The booking is valid for 3 months from the booking date.',
      'GST is charged on the final jewellery bill as per law.',
    ],
  },
];

/** Advance for Gold Booking, as a percentage of the booked value */
export const GOLD_BOOKING_ADVANCE_PCT = 10;

/** Making charge waived (up to) in Swarna Monthly */
export const SWARNA_MAKING_WAIVER_PCT = 12;
