/** Domain types shared by data, services, store and screens. */

export type Purity = '24K' | '22K' | '18K' | 'Silver';
export type GoldPurity = Exclude<Purity, 'Silver'>;

/** Rate per gram for each metal */
export type Rates = Record<Purity, number>;

export type RateBoard = {
  today: Rates;
  yesterday: Rates;
  /** ISO timestamp of the last update */
  updatedAt: string;
};

export type RatePoint = { day: string; rate: number };

export type SchemeId = 'swarna-monthly' | 'bonus-plus' | 'gold-booking';

export type Scheme = {
  id: SchemeId;
  name: string;
  kind: 'monthly' | 'booking';
  /** e.g. "₹1,000 to ₹50,000" or "10% advance" */
  instalmentLabel: string;
  minInstalment: number;
  maxInstalment: number;
  /** Amount step for the join flow */
  step: number;
  durationMonths: number;
  durationLabel: string;
  benefit: string;
  /** Short line on the plan card, e.g. "0% making charge (11 instalments)" */
  cardLine: string;
  /** Three highlights shown as icons on the plan page */
  features: { icon: 'making' | 'buyback' | 'hallmark' | 'bonus' | 'lock' | 'calendar'; label: string }[];
  /** Colour and drawing of the plan card */
  appearance: { background: string; art: ProductCategory; artVariant: 0 | 1 | 2 | 3 };
  summary: string;
  howItWorks: string[];
  benefits: string[];
  terms: string[];
};

export type Nominee = { name: string; relation: string };

export type Gender = 'Female' | 'Male' | 'Other' | '';

export type Address = { line1: string; line2: string; city: string; state: string; pin: string };

/** Identity documents a customer can add; at least one is needed to join a plan */
export type DocumentType = 'aadhaar' | 'voter' | 'passport' | 'licence';

export type IdDocument = {
  /** Stored masked, e.g. XXXX XXXX 4821 */
  masked: string;
  /** Day key */
  addedOn: string;
};

export type Profile = {
  name: string;
  city: string;
  mobile: string;
  email: string;
  /** Day key (YYYY-MM-DD), or '' if not given */
  dob: string;
  gender: Gender;
  address: Address;
  documents: Partial<Record<DocumentType, IdDocument>>;
  nominee: Nominee;
};

export type Session = {
  onboardingSeen: boolean;
  loggedIn: boolean;
  profileComplete: boolean;
};

export type Enrolment = {
  id: string;
  accountNo: string;
  schemeId: SchemeId;
  monthlyAmount: number;
  /** Day key (YYYY-MM-DD) when instalment 1 was due. Instalment n is due n-1 months later. */
  startDay: string;
  nominee: Nominee;
  /** Preferred showroom, chosen when joining */
  storeId?: string;
  referralCode?: string;
  joinedAt: string;
};

export type PaymentMethod = 'upi' | 'card' | 'netbanking' | 'cash';

export type Transaction = {
  id: string;
  receiptNo: string;
  enrolmentId: string;
  schemeId: SchemeId;
  instalmentNo: number;
  amount: number;
  /** 22K rate per gram on the payment date. Never recalculated. */
  rate22k: number;
  /** Grams added by this instalment, rounded down to 3 decimals. Never recalculated. */
  grams: number;
  method: PaymentMethod;
  reference: string;
  /** ISO timestamp */
  paidAt: string;
};

export type InstalmentStatus = 'paid' | 'due' | 'upcoming';

export type InstalmentRow = {
  no: number;
  dueDay: string;
  amount: number;
  status: InstalmentStatus;
  transaction?: Transaction;
};

export type ProductCategory = 'Rings' | 'Necklaces' | 'Earrings' | 'Bangles' | 'Chains' | 'Coins';

export type Product = {
  id: string;
  name: string;
  category: ProductCategory;
  purity: Purity;
  /** Net metal weight in grams */
  netWeight: number;
  makingChargePct: number;
  stoneCharge: number;
  description: string;
  /** Picks one of the four drawings for the category */
  artVariant: 0 | 1 | 2 | 3;
  featured?: boolean;
};

export type PriceBreakdown = {
  goldValue: number;
  makingCharge: number;
  stoneCharge: number;
  gst: number;
  total: number;
};

export type Booking = {
  id: string;
  reference: string;
  storeId: string;
  /** Day key of the visit */
  day: string;
  slot: string;
  productId?: string;
  note: string;
  /** Name and mobile, when booked without logging in */
  guestName?: string;
  guestMobile?: string;
  status: 'confirmed' | 'cancelled';
  createdAt: string;
};

export type VoucherStatus = 'active' | 'expired' | 'redeemed';

export type Voucher = {
  id: string;
  title: string;
  detail: string;
  code: string;
  status: VoucherStatus;
  /** Day key: valid until (active), expired on (expired) or used on (redeemed) */
  day: string;
};

export type FeedbackKind = 'suggestion' | 'issue';

export type Feedback = {
  id: string;
  reference: string;
  kind: FeedbackKind;
  topic: string;
  message: string;
  createdAt: string;
};

export type NotificationType = 'due' | 'payment' | 'rate' | 'offer';

/** Where tapping a notification or banner goes */
export type AppLink = { pathname: string; params?: Record<string, string> };

export type AppNotification = {
  id: string;
  type: NotificationType;
  title: string;
  body: string;
  createdAt: string;
  read: boolean;
  link?: AppLink;
};

export type Offer = {
  id: string;
  eyebrow: string;
  title: string;
  body: string;
  cta: string;
  link: AppLink;
  motif: 'bangle' | 'coins' | 'lotus';
};

/** Another customer of the shop, for the jeweller admin preview */
export type ShopCustomerSeed = {
  id: string;
  name: string;
  city: string;
  mobile: string;
  schemeId: Exclude<SchemeId, 'gold-booking'>;
  monthlyAmount: number;
  paidCount: number;
  /** Days from today until instalment (paidCount + 1) is due. Negative means overdue. */
  nextDueOffsetDays: number;
};

/** Everything the app saves on the phone */
export type AppData = {
  /** Day the dates were last anchored to; used to keep the demo current (see store) */
  anchorDay: string;
  session: Session;
  profile: Profile;
  rates: RateBoard;
  enrolments: Enrolment[];
  transactions: Transaction[];
  /** Product ids */
  wishlist: string[];
  bookings: Booking[];
  notifications: AppNotification[];
  vouchers: Voucher[];
  feedback: Feedback[];
  counters: { receipt: number; account: number; booking: number; notification: number; feedback: number };
};
