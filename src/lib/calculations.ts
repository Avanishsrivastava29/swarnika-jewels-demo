/**
 * Calculation rules for the gold savings app. Pure functions with unit tests
 * (calculations.test.ts). Money is in rupees, weights in grams, rates per gram.
 *
 * Integer arithmetic is used where possible (milligrams, paise) so results do not
 * pick up floating-point noise such as 0.43399999.
 */
import { addMonthsToKey } from './dates';
import type { InstalmentRow, PriceBreakdown, Rates, Transaction } from './types';

const MG_PER_GRAM = 1000;

function toMilligrams(grams: number): number {
  return Math.round(grams * MG_PER_GRAM);
}

/**
 * Grams added = instalment amount ÷ 22K rate per gram on the payment date,
 * rounded DOWN to 3 decimals.
 */
export function gramsForAmount(amount: number, ratePerGram: number): number {
  if (amount <= 0 || ratePerGram <= 0) return 0;
  const amountPaise = Math.round(amount * 100);
  const ratePaise = Math.round(ratePerGram * 100);
  const milligrams = Math.floor((amountPaise * MG_PER_GRAM) / ratePaise);
  return milligrams / MG_PER_GRAM;
}

/**
 * Total grams = sum of the grams stored on each paid instalment.
 * Old instalments are never recalculated at today's rate.
 */
export function sumGrams(grams: readonly number[]): number {
  const totalMg = grams.reduce((sum, g) => sum + toMilligrams(g), 0);
  return totalMg / MG_PER_GRAM;
}

export function sumAmounts(amounts: readonly number[]): number {
  return amounts.reduce((sum, a) => sum + a, 0);
}

/** Average rate = total paid ÷ total grams, rounded to paise. 0 when nothing is saved yet. */
export function averageRate(totalPaid: number, totalGrams: number): number {
  if (totalGrams <= 0) return 0;
  return Math.round((totalPaid / totalGrams) * 100) / 100;
}

/** Current value = total grams × today's 22K rate, rounded to the rupee */
export function currentValue(totalGrams: number, todayRate22k: number): number {
  return Math.round((toMilligrams(totalGrams) * todayRate22k) / MG_PER_GRAM);
}

/** Rupees → grams for the calculator (same rounding as instalments) */
export const rupeesToGrams = gramsForAmount;

/** Grams → rupees for the calculator, rounded to the rupee */
export function gramsToRupees(grams: number, ratePerGram: number): number {
  if (grams <= 0 || ratePerGram <= 0) return 0;
  return Math.round((toMilligrams(grams) * ratePerGram) / MG_PER_GRAM);
}

/**
 * Jewellery price breakdown. Each line is rounded to the rupee so the lines
 * always add up to the total shown on screen.
 *
 *   Gold value     = net weight × today's rate for the item's purity
 *   Making charge  = gold value × making charge %
 *   GST            = gstPercent of (gold value + making charge + stone charge)
 *   Final price    = gold value + making charge + stone charge + GST
 */
export function priceBreakdown(input: {
  netWeight: number;
  ratePerGram: number;
  makingChargePct: number;
  stoneCharge: number;
  gstPercent: number;
}): PriceBreakdown {
  const goldValue = Math.round((toMilligrams(input.netWeight) * input.ratePerGram) / MG_PER_GRAM);
  const makingCharge = Math.round((goldValue * input.makingChargePct) / 100);
  const stoneCharge = Math.round(input.stoneCharge);
  const gst = Math.round(((goldValue + makingCharge + stoneCharge) * input.gstPercent) / 100);
  return {
    goldValue,
    makingCharge,
    stoneCharge,
    gst,
    total: goldValue + makingCharge + stoneCharge + gst,
  };
}

/** Change from yesterday, in rupees and percent */
export function rateChange(today: number, yesterday: number): { amount: number; percent: number } {
  const amount = today - yesterday;
  const percent = yesterday > 0 ? (amount / yesterday) * 100 : 0;
  return { amount, percent };
}

/** 24K and 18K rates derived from a 22K rate by purity, rounded to ₹5 (admin helper) */
export function deriveRatesFrom22k(rate22k: number): Pick<Rates, '24K' | '18K'> {
  const roundTo5 = (n: number) => Math.round(n / 5) * 5;
  return { '24K': roundTo5((rate22k * 24) / 22), '18K': roundTo5((rate22k * 18) / 22) };
}

export type EnrolmentTotals = {
  paidCount: number;
  totalPaid: number;
  totalGrams: number;
  averageRate: number;
  currentValue: number;
};

/** Totals for one scheme account from its paid instalments */
export function enrolmentTotals(transactions: readonly Transaction[], todayRate22k: number): EnrolmentTotals {
  const totalPaid = sumAmounts(transactions.map((t) => t.amount));
  const totalGrams = sumGrams(transactions.map((t) => t.grams));
  return {
    paidCount: transactions.length,
    totalPaid,
    totalGrams,
    averageRate: averageRate(totalPaid, totalGrams),
    currentValue: currentValue(totalGrams, todayRate22k),
  };
}

/** Instalment n is due n-1 calendar months after the first instalment. */
export function instalmentDueDay(startDay: string, instalmentNo: number): string {
  return addMonthsToKey(startDay, instalmentNo - 1);
}

/** Maturity is one month after the last instalment is due. */
export function maturityDay(startDay: string, instalments: number): string {
  return addMonthsToKey(startDay, instalments);
}

/**
 * The full instalment schedule: Paid for instalments with a payment, Due for the
 * first unpaid one, Upcoming for the rest.
 */
export function buildSchedule(input: {
  startDay: string;
  monthlyAmount: number;
  instalments: number;
  transactions: readonly Transaction[];
}): InstalmentRow[] {
  const byNo = new Map(input.transactions.map((t) => [t.instalmentNo, t]));
  let dueAssigned = false;
  const rows: InstalmentRow[] = [];
  for (let no = 1; no <= input.instalments; no += 1) {
    const transaction = byNo.get(no);
    let status: InstalmentRow['status'];
    if (transaction) {
      status = 'paid';
    } else if (!dueAssigned) {
      status = 'due';
      dueAssigned = true;
    } else {
      status = 'upcoming';
    }
    rows.push({
      no,
      dueDay: instalmentDueDay(input.startDay, no),
      amount: transaction?.amount ?? input.monthlyAmount,
      status,
      transaction,
    });
  }
  return rows;
}

/** Number of unpaid instalments whose due day is before today */
export function overdueInstalments(input: {
  startDay: string;
  paidCount: number;
  instalments: number;
  today: string;
}): number {
  let count = 0;
  for (let no = input.paidCount + 1; no <= input.instalments; no += 1) {
    if (instalmentDueDay(input.startDay, no) < input.today) count += 1;
  }
  return count;
}

/** Swarna Monthly example: total saved, grams at today's rate and the making charge waived */
export function swarnaExample(monthlyAmount: number, rate22k: number, instalments: number, waiverPct: number) {
  const totalPaid = monthlyAmount * instalments;
  const grams = gramsForAmount(totalPaid, rate22k);
  const goldValue = gramsToRupees(grams, rate22k);
  const makingSaved = Math.round((goldValue * waiverPct) / 100);
  return { totalPaid, grams, goldValue, makingSaved };
}

/** Bonus Plus example: bonus is 50% of one instalment, paid at maturity */
export function bonusExample(monthlyAmount: number, instalments: number) {
  const totalPaid = monthlyAmount * instalments;
  const bonus = Math.round(monthlyAmount * 0.5);
  return { totalPaid, bonus, buyingValue: totalPaid + bonus };
}

/** Gold Booking: customer pays the lower of the booked rate and the purchase-day rate */
export function bookingPayable(grams: number, bookedRate: number, purchaseDayRate: number): number {
  return gramsToRupees(grams, Math.min(bookedRate, purchaseDayRate));
}

/** Advance for Gold Booking, as a percentage of the booked value */
export function bookingAdvance(bookedValue: number, advancePct: number): number {
  return Math.round((bookedValue * advancePct) / 100);
}
