import { brand } from '@/config/brand';
import { demoConfig } from '@/config/demo';
import { gramsForAmount, instalmentDueDay } from '@/lib/calculations';
import { addDays, addMonths, isoAtTime, fromDayKey, toDayKey } from '@/lib/dates';
import { formatINR, formatGrams, ordinal } from '@/lib/format';
import type { AppData, AppNotification, Transaction } from '@/lib/types';

import { DEMO_CUSTOMER, DEMO_ENROLMENT, DEMO_WISHLIST } from './customers';
import { SEED_RATES_TODAY, SEED_RATES_YESTERDAY } from './rates';

const METHOD_REFERENCE_PREFIX: Record<Transaction['method'], string> = {
  upi: 'UPI',
  card: 'CARD',
  netbanking: 'NB',
  cash: 'CASH',
};

/**
 * Builds the starting data for the demo, with every date relative to `now`
 * so the demo never looks out of date. "Reset demo data" calls this again.
 */
export function createSeedData(now: Date = new Date()): AppData {
  const today = toDayKey(now);
  const enrolmentId = 'enr-0412';

  // The 7th instalment is due in 5 days, so the 1st was due 6 months before that.
  const nextDue = addDays(fromDayKey(today), DEMO_ENROLMENT.nextDueInDays);
  const startDay = toDayKey(addMonths(nextDue, -DEMO_ENROLMENT.paidRates.length));

  const transactions: Transaction[] = DEMO_ENROLMENT.paidRates.map((rate, index) => {
    const instalmentNo = index + 1;
    const method = DEMO_ENROLMENT.paidMethods[index] ?? 'upi';
    // Paid on the due date or a day or two before, at a plausible time of day
    const paidDay = addDays(fromDayKey(instalmentDueDay(startDay, instalmentNo)), -(index % 3));
    return {
      id: `txn-seed-${instalmentNo}`,
      receiptNo: `${brand.code}-R-${1000 + instalmentNo}`,
      enrolmentId,
      schemeId: DEMO_ENROLMENT.schemeId,
      instalmentNo,
      amount: DEMO_ENROLMENT.monthlyAmount,
      rate22k: rate,
      grams: gramsForAmount(DEMO_ENROLMENT.monthlyAmount, rate),
      method,
      reference: `${METHOD_REFERENCE_PREFIX[method]}${(731904 + instalmentNo * 48271).toString()}`,
      paidAt: isoAtTime(paidDay, 10 + (index % 4) * 2, 15 + index * 7),
    };
  });

  const lastPaid = transactions[transactions.length - 1];
  const seventh = ordinal(DEMO_ENROLMENT.paidRates.length + 1);
  const changeToday = SEED_RATES_TODAY['22K'] - SEED_RATES_YESTERDAY['22K'];

  const notifications: AppNotification[] = [
    {
      id: 'ntf-seed-1',
      type: 'due',
      title: 'Instalment due in 5 days',
      body: `Your ${seventh} Swarna Monthly instalment of ${formatINR(DEMO_ENROLMENT.monthlyAmount)} is due in 5 days. Pay early to lock in today’s rate.`,
      createdAt: isoAtTime(now, 9, 0),
      read: false,
      link: { pathname: '/my-scheme/[id]', params: { id: enrolmentId } },
    },
    {
      id: 'ntf-seed-2',
      type: 'rate',
      title: 'Gold rate updated',
      body: `22K gold is ${formatINR(SEED_RATES_TODAY['22K'])}/g today, up ${formatINR(changeToday)} from yesterday.`,
      createdAt: isoAtTime(now, demoConfig.seededRateTime.hour, demoConfig.seededRateTime.minute),
      read: false,
      link: { pathname: '/rates' },
    },
    {
      id: 'ntf-seed-3',
      type: 'offer',
      title: 'Bangle Week has started',
      body: '25% off making charges on all bangles this week, at every showroom.',
      createdAt: isoAtTime(addDays(now, -2), 11, 0),
      read: true,
      link: { pathname: '/shop', params: { category: 'Bangles' } },
    },
  ];
  if (lastPaid) {
    notifications.push({
      id: 'ntf-seed-4',
      type: 'payment',
      title: 'Payment received',
      body: `${formatINR(lastPaid.amount)} received for instalment ${lastPaid.instalmentNo} of Swarna Monthly. ${formatGrams(lastPaid.grams)} of gold added.`,
      createdAt: lastPaid.paidAt,
      read: true,
      link: { pathname: '/receipt/[id]', params: { id: lastPaid.id } },
    });
  }

  return {
    anchorDay: today,
    session: { onboardingSeen: false, loggedIn: false, profileComplete: false },
    profile: {
      name: DEMO_CUSTOMER.name,
      city: DEMO_CUSTOMER.city,
      mobile: '',
      email: DEMO_CUSTOMER.email,
      dob: DEMO_CUSTOMER.dob,
      gender: DEMO_CUSTOMER.gender,
      address: { ...DEMO_CUSTOMER.address },
      documents: { aadhaar: { masked: DEMO_CUSTOMER.aadhaarMasked, addedOn: startDay } },
      nominee: { ...DEMO_CUSTOMER.nominee },
    },
    rates: {
      today: { ...SEED_RATES_TODAY },
      yesterday: { ...SEED_RATES_YESTERDAY },
      updatedAt: isoAtTime(now, demoConfig.seededRateTime.hour, demoConfig.seededRateTime.minute),
    },
    enrolments: [
      {
        id: enrolmentId,
        accountNo: DEMO_ENROLMENT.accountNo,
        schemeId: DEMO_ENROLMENT.schemeId,
        monthlyAmount: DEMO_ENROLMENT.monthlyAmount,
        startDay,
        nominee: { ...DEMO_CUSTOMER.nominee },
        joinedAt: transactions[0]?.paidAt ?? now.toISOString(),
      },
    ],
    transactions,
    wishlist: [...DEMO_WISHLIST],
    bookings: [],
    notifications,
    vouchers: [
      {
        id: 'vch-1',
        title: '₹500 off making charges',
        detail: 'On any gold jewellery bill above ₹25,000.',
        code: `${brand.code}500`,
        status: 'active',
        day: toDayKey(addDays(now, 30)),
      },
      {
        id: 'vch-2',
        title: 'Free silver coin',
        detail: 'A 5 g silver coin when your scheme matures.',
        code: `${brand.code}COIN`,
        status: 'active',
        day: toDayKey(addDays(now, 150)),
      },
      {
        id: 'vch-3',
        title: 'Diwali: 20% off making charges',
        detail: 'Festive offer on necklaces and bangles.',
        code: `${brand.code}DIWALI`,
        status: 'expired',
        day: toDayKey(addDays(now, -45)),
      },
      {
        id: 'vch-4',
        title: 'Welcome gift: ₹250 off',
        detail: 'Used on your first purchase.',
        code: `${brand.code}HELLO`,
        status: 'redeemed',
        day: toDayKey(addDays(now, -120)),
      },
    ],
    feedback: [],
    counters: { receipt: 1000 + transactions.length, account: 412, booking: 100, notification: 10, feedback: 1000 },
  };
}
