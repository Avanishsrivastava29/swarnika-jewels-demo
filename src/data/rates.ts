import type { GoldPurity, Rates } from '@/lib/types';

/** All rates are invented for the demo. Per gram, in rupees. */
export const SEED_RATES_TODAY: Rates = {
  '24K': 13090,
  '22K': 12000,
  '18K': 9820,
  Silver: 165,
};

export const SEED_RATES_YESTERDAY: Rates = {
  '24K': 13035,
  '22K': 11950,
  '18K': 9780,
  Silver: 167,
};

/**
 * 30 days of fixed history, oldest first. The last value is today and the one
 * before it is yesterday. Fixed (not random) so the chart looks the same every time.
 * The rates service replaces the last point with today's live rate.
 */
export const RATE_HISTORY_30D: Record<GoldPurity, number[]> = {
  '24K': [
    12700, 12725, 12685, 12665, 12715, 12765, 12755, 12785, 12830, 12800, 12775, 12815, 12860, 12895, 12880, 12850, 12890, 12925,
    12960, 12940, 12910, 12950, 12985, 13015, 12995, 12975, 13005, 13055, 13035, 13090,
  ],
  '22K': [
    11640, 11665, 11630, 11610, 11655, 11700, 11690, 11720, 11760, 11735, 11710, 11745, 11790, 11820, 11805, 11780, 11815, 11850,
    11880, 11860, 11835, 11870, 11905, 11930, 11910, 11895, 11920, 11965, 11950, 12000,
  ],
  '18K': [
    9520, 9540, 9520, 9500, 9540, 9570, 9560, 9590, 9620, 9600, 9580, 9610, 9650, 9670, 9660, 9640, 9670, 9700, 9720, 9700, 9680,
    9710, 9740, 9760, 9740, 9730, 9750, 9790, 9780, 9820,
  ],
};

/** Days of history shown by the longest chart range (1Y) */
export const RATE_HISTORY_DAYS = 365;

/** Small, fixed pseudo-random generator, so the older history is the same on every phone */
function seededRandom(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const roundTo5 = (n: number) => Math.round(n / 5) * 5;

/**
 * A year of 22K history, oldest first, ending with the fixed 30 days above.
 * The older days are a fixed, gently rising walk (gold was about 18% cheaper a year ago).
 * 24K and 18K follow 22K at the ratio they have on the first of the fixed 30 days.
 */
function buildYear(): Record<GoldPurity, number[]> {
  const fixed22 = RATE_HISTORY_30D['22K'];
  const olderDays = RATE_HISTORY_DAYS - fixed22.length;
  const random = seededRandom(20261224);
  const older: number[] = [];
  let rate = fixed22[0]!;
  // Walk backwards from the start of the fixed history
  const dailyDrift = (fixed22[0]! * 0.18) / olderDays;
  for (let i = 0; i < olderDays; i++) {
    rate = rate - dailyDrift + (random() - 0.5) * 70;
    older.unshift(roundTo5(rate));
  }
  const year22 = [...older, ...fixed22];
  const scaled = (purity: GoldPurity) => {
    const ratio = RATE_HISTORY_30D[purity][0]! / fixed22[0]!;
    return [...older.map((r) => roundTo5(r * ratio)), ...RATE_HISTORY_30D[purity]];
  };
  return { '24K': scaled('24K'), '22K': year22, '18K': scaled('18K') };
}

/** One year of history per purity, oldest first. The last value is today. */
export const RATE_HISTORY_1Y: Record<GoldPurity, number[]> = buildYear();
