import {
  averageRate,
  bonusExample,
  bookingAdvance,
  bookingPayable,
  buildSchedule,
  currentValue,
  deriveRatesFrom22k,
  enrolmentTotals,
  gramsForAmount,
  gramsToRupees,
  maturityDay,
  overdueInstalments,
  priceBreakdown,
  rateChange,
  sumAmounts,
  sumGrams,
  swarnaExample,
} from './calculations';
import type { Transaction } from './types';

/** Priya's six paid instalments from the brief */
const BRIEF_TABLE = [
  { no: 1, rate: 11200, grams: 0.446 },
  { no: 2, rate: 11350, grams: 0.44 },
  { no: 3, rate: 11500, grams: 0.434 },
  { no: 4, rate: 11420, grams: 0.437 },
  { no: 5, rate: 11700, grams: 0.427 },
  { no: 6, rate: 11850, grams: 0.421 },
];

function tx(no: number, rate: number, grams: number): Transaction {
  return {
    id: `t${no}`,
    receiptNo: `R${no}`,
    enrolmentId: 'e1',
    schemeId: 'swarna-monthly',
    instalmentNo: no,
    amount: 5000,
    rate22k: rate,
    grams,
    method: 'upi',
    reference: 'ref',
    paidAt: '2026-01-01T05:00:00.000Z',
  };
}

describe('gramsForAmount', () => {
  it.each(BRIEF_TABLE)('instalment $no: ₹5,000 at ₹$rate/g adds $grams g', ({ rate, grams }) => {
    expect(gramsForAmount(5000, rate)).toBe(grams);
  });

  it('rounds down, never up', () => {
    // 5000 / 11200 = 0.446428… → 0.446 (not 0.447)
    expect(gramsForAmount(5000, 11200)).toBe(0.446);
    // 1000 / 3000 = 0.33333… → 0.333
    expect(gramsForAmount(1000, 3000)).toBe(0.333);
    // 2000 / 3000 = 0.66666… → 0.666, not 0.667
    expect(gramsForAmount(2000, 3000)).toBe(0.666);
  });

  it('handles exact results without floating-point loss', () => {
    expect(gramsForAmount(12000, 12000)).toBe(1);
    expect(gramsForAmount(6000, 12000)).toBe(0.5);
    expect(gramsForAmount(5000, 12000)).toBe(0.416);
  });

  it('returns 0 for empty or invalid input', () => {
    expect(gramsForAmount(0, 12000)).toBe(0);
    expect(gramsForAmount(5000, 0)).toBe(0);
  });
});

describe('totals from the brief table', () => {
  const transactions = BRIEF_TABLE.map((r) => tx(r.no, r.rate, r.grams));

  it('total grams is the sum of stored grams: 2.605 g', () => {
    expect(sumGrams(BRIEF_TABLE.map((r) => r.grams))).toBe(2.605);
  });

  it('total paid is ₹30,000', () => {
    expect(sumAmounts(transactions.map((t) => t.amount))).toBe(30000);
  });

  it('average rate = total paid ÷ total grams', () => {
    expect(averageRate(30000, 2.605)).toBe(11516.31);
    expect(averageRate(0, 0)).toBe(0);
  });

  it('current value = total grams × today’s 22K rate', () => {
    expect(currentValue(2.605, 12000)).toBe(31260);
  });

  it('enrolmentTotals combines them', () => {
    expect(enrolmentTotals(transactions, 12000)).toEqual({
      paidCount: 6,
      totalPaid: 30000,
      totalGrams: 2.605,
      averageRate: 11516.31,
      currentValue: 31260,
    });
  });

  it('never recalculates old instalments when today’s rate changes', () => {
    const atNewRate = enrolmentTotals(transactions, 15000);
    expect(atNewRate.totalGrams).toBe(2.605);
    expect(atNewRate.totalPaid).toBe(30000);
    expect(atNewRate.currentValue).toBe(39075);
  });

  it('adding the 7th instalment at today’s ₹12,000 adds 0.416 g', () => {
    const seventh = tx(7, 12000, gramsForAmount(5000, 12000));
    const totals = enrolmentTotals([...transactions, seventh], 12000);
    expect(totals.totalGrams).toBe(3.021);
    expect(totals.totalPaid).toBe(35000);
  });
});

describe('priceBreakdown', () => {
  const gstPercent = 3;

  it('Lotus Band Ring: 22K, 3.2 g, 12% making, no stone', () => {
    expect(priceBreakdown({ netWeight: 3.2, ratePerGram: 12000, makingChargePct: 12, stoneCharge: 0, gstPercent })).toEqual({
      goldValue: 38400,
      makingCharge: 4608,
      stoneCharge: 0,
      gst: 1290,
      total: 44298,
    });
  });

  it('Temple Bell Jhumka: 22K, 8.5 g, 16% making, ₹1,500 stone', () => {
    expect(priceBreakdown({ netWeight: 8.5, ratePerGram: 12000, makingChargePct: 16, stoneCharge: 1500, gstPercent })).toEqual({
      goldValue: 102000,
      makingCharge: 16320,
      stoneCharge: 1500,
      gst: 3595,
      total: 123415,
    });
  });

  it('Everyday Rope Chain: 22K, 10 g, 9% making', () => {
    expect(priceBreakdown({ netWeight: 10, ratePerGram: 12000, makingChargePct: 9, stoneCharge: 0, gstPercent })).toEqual({
      goldValue: 120000,
      makingCharge: 10800,
      stoneCharge: 0,
      gst: 3924,
      total: 134724,
    });
  });

  it('Lakshmi Coin: 24K, 5 g, 3% making', () => {
    expect(priceBreakdown({ netWeight: 5, ratePerGram: 13090, makingChargePct: 3, stoneCharge: 0, gstPercent })).toEqual({
      goldValue: 65450,
      makingCharge: 1964,
      stoneCharge: 0,
      gst: 2022,
      total: 69436,
    });
  });

  it('the lines always add up to the total', () => {
    const b = priceBreakdown({ netWeight: 7.35, ratePerGram: 9820, makingChargePct: 13.5, stoneCharge: 999, gstPercent });
    expect(b.goldValue + b.makingCharge + b.stoneCharge + b.gst).toBe(b.total);
  });

  it('follows the rate: a higher rate gives a higher price', () => {
    const low = priceBreakdown({ netWeight: 3.2, ratePerGram: 12000, makingChargePct: 12, stoneCharge: 0, gstPercent });
    const high = priceBreakdown({ netWeight: 3.2, ratePerGram: 12500, makingChargePct: 12, stoneCharge: 0, gstPercent });
    expect(high.total).toBeGreaterThan(low.total);
  });
});

describe('rates', () => {
  it('rateChange gives rupees and percent', () => {
    expect(rateChange(12000, 11950).amount).toBe(50);
    expect(rateChange(12000, 11950).percent).toBeCloseTo(0.4184, 3);
    expect(rateChange(165, 167).amount).toBe(-2);
  });

  it('deriveRatesFrom22k matches the brief’s seeded 24K and 18K', () => {
    expect(deriveRatesFrom22k(12000)).toEqual({ '24K': 13090, '18K': 9820 });
  });

  it('gramsToRupees rounds to the rupee', () => {
    expect(gramsToRupees(2.605, 12000)).toBe(31260);
    expect(gramsToRupees(1.234, 13090)).toBe(16153);
  });
});

describe('schedule', () => {
  const transactions = BRIEF_TABLE.map((r) => tx(r.no, r.rate, r.grams));

  it('marks 6 paid, the 7th due and the rest upcoming', () => {
    const rows = buildSchedule({ startDay: '2026-06-29', monthlyAmount: 5000, instalments: 11, transactions });
    expect(rows).toHaveLength(11);
    expect(rows.filter((r) => r.status === 'paid')).toHaveLength(6);
    expect(rows[6]?.status).toBe('due');
    expect(rows[6]?.dueDay).toBe('2026-12-29');
    expect(rows.slice(7).every((r) => r.status === 'upcoming')).toBe(true);
  });

  it('clamps month ends (31 Jan → 28 Feb)', () => {
    const rows = buildSchedule({ startDay: '2027-01-31', monthlyAmount: 1000, instalments: 3, transactions: [] });
    expect(rows.map((r) => r.dueDay)).toEqual(['2027-01-31', '2027-02-28', '2027-03-31']);
  });

  it('maturity is one month after the 11th instalment', () => {
    expect(maturityDay('2026-06-29', 11)).toBe('2027-05-29');
  });

  it('counts overdue instalments', () => {
    expect(overdueInstalments({ startDay: '2026-06-29', paidCount: 6, instalments: 11, today: '2026-12-24' })).toBe(0);
    expect(overdueInstalments({ startDay: '2026-06-29', paidCount: 5, instalments: 11, today: '2026-12-24' })).toBe(1);
    expect(overdueInstalments({ startDay: '2026-06-29', paidCount: 11, instalments: 11, today: '2027-12-24' })).toBe(0);
  });
});

describe('scheme examples', () => {
  it('Swarna Monthly: ₹5,000 × 11 at ₹12,000/g', () => {
    expect(swarnaExample(5000, 12000, 11, 12)).toEqual({
      totalPaid: 55000,
      grams: 4.583,
      goldValue: 54996,
      makingSaved: 6600,
    });
  });

  it('Bonus Plus: bonus is half of one instalment', () => {
    expect(bonusExample(5000, 11)).toEqual({ totalPaid: 55000, bonus: 2500, buyingValue: 57500 });
  });

  it('Gold Booking: pays the lower of booked and purchase-day rate', () => {
    expect(bookingPayable(10, 12000, 12400)).toBe(120000);
    expect(bookingPayable(10, 12000, 11800)).toBe(118000);
    expect(bookingAdvance(120000, 10)).toBe(12000);
  });
});
