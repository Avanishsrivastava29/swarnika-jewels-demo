import type { Address, Gender, Nominee, ShopCustomerSeed } from '@/lib/types';

/** The logged-in demo customer */
export const DEMO_CUSTOMER = {
  name: 'Priya Sharma',
  city: 'Lucknow',
  email: '',
  dob: '1990-08-14',
  gender: 'Female' as Gender,
  address: {
    line1: 'B-214, Sector 12',
    line2: 'Gomti Nagar',
    city: 'Lucknow',
    state: 'Uttar Pradesh',
    pin: '226010',
  } satisfies Address,
  /** Aadhaar added (KYC verified), shown masked */
  aadhaarMasked: 'XXXX XXXX 4821',
  nominee: { name: 'Rahul Sharma', relation: 'Spouse' } satisfies Nominee,
};

/**
 * Priya's active scheme: Swarna Monthly at ₹5,000 a month, six instalments paid,
 * the seventh due in 5 days. Dates are set relative to today by the seed.
 */
export const DEMO_ENROLMENT = {
  schemeId: 'swarna-monthly' as const,
  monthlyAmount: 5000,
  accountNo: 'SWJ-SM-0412',
  nextDueInDays: 5,
  /** 22K rate on each payment date, from the brief */
  paidRates: [11200, 11350, 11500, 11420, 11700, 11850],
  /** Payment method of each paid instalment (the 4th was paid in cash at the shop) */
  paidMethods: ['upi', 'upi', 'card', 'cash', 'netbanking', 'upi'] as const,
};

export const DEMO_WISHLIST = ['ring-lotus-band', 'earring-temple-bell'];

/**
 * 12 invented customers for the jeweller admin preview. Three are overdue
 * (Sunita, Arvind with two missed instalments, and Kavita). Rakesh has matured.
 */
export const SHOP_CUSTOMERS: ShopCustomerSeed[] = [
  {
    id: 'c01',
    name: 'Anjali Verma',
    city: 'Lucknow',
    mobile: '9812300101',
    schemeId: 'swarna-monthly',
    monthlyAmount: 3000,
    paidCount: 9,
    nextDueOffsetDays: 12,
  },
  {
    id: 'c02',
    name: 'Imran Khan',
    city: 'Lucknow',
    mobile: '9812300102',
    schemeId: 'bonus-plus',
    monthlyAmount: 10000,
    paidCount: 3,
    nextDueOffsetDays: 20,
  },
  {
    id: 'c03',
    name: 'Sunita Yadav',
    city: 'Kanpur',
    mobile: '9812300103',
    schemeId: 'swarna-monthly',
    monthlyAmount: 2000,
    paidCount: 5,
    nextDueOffsetDays: -9,
  },
  {
    id: 'c04',
    name: 'Rakesh Gupta',
    city: 'Varanasi',
    mobile: '9812300104',
    schemeId: 'swarna-monthly',
    monthlyAmount: 15000,
    paidCount: 11,
    nextDueOffsetDays: 3,
  },
  {
    id: 'c05',
    name: 'Neha Srivastava',
    city: 'Lucknow',
    mobile: '9812300105',
    schemeId: 'bonus-plus',
    monthlyAmount: 5000,
    paidCount: 7,
    nextDueOffsetDays: 2,
  },
  {
    id: 'c06',
    name: 'Arvind Mishra',
    city: 'Varanasi',
    mobile: '9812300106',
    schemeId: 'swarna-monthly',
    monthlyAmount: 8000,
    paidCount: 2,
    nextDueOffsetDays: -40,
  },
  {
    id: 'c07',
    name: 'Farah Naqvi',
    city: 'Lucknow',
    mobile: '9812300107',
    schemeId: 'swarna-monthly',
    monthlyAmount: 4000,
    paidCount: 6,
    nextDueOffsetDays: 16,
  },
  {
    id: 'c08',
    name: 'Deepak Tiwari',
    city: 'Kanpur',
    mobile: '9812300108',
    schemeId: 'bonus-plus',
    monthlyAmount: 2500,
    paidCount: 1,
    nextDueOffsetDays: 25,
  },
  {
    id: 'c09',
    name: 'Kavita Pandey',
    city: 'Varanasi',
    mobile: '9812300109',
    schemeId: 'bonus-plus',
    monthlyAmount: 20000,
    paidCount: 8,
    nextDueOffsetDays: -4,
  },
  {
    id: 'c10',
    name: 'Sanjay Agarwal',
    city: 'Kanpur',
    mobile: '9812300110',
    schemeId: 'swarna-monthly',
    monthlyAmount: 50000,
    paidCount: 10,
    nextDueOffsetDays: 8,
  },
  {
    id: 'c11',
    name: 'Pooja Chaurasia',
    city: 'Lucknow',
    mobile: '9812300111',
    schemeId: 'swarna-monthly',
    monthlyAmount: 1000,
    paidCount: 4,
    nextDueOffsetDays: 27,
  },
  {
    id: 'c12',
    name: 'Vikram Singh',
    city: 'Kanpur',
    mobile: '9812300112',
    schemeId: 'bonus-plus',
    monthlyAmount: 6000,
    paidCount: 6,
    nextDueOffsetDays: 6,
  },
];
