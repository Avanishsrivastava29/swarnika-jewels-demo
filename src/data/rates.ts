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
    12700, 12725, 12685, 12665, 12715, 12765, 12755, 12785, 12830, 12800, 12775, 12815, 12860, 12895, 12880,
    12850, 12890, 12925, 12960, 12940, 12910, 12950, 12985, 13015, 12995, 12975, 13005, 13055, 13035, 13090,
  ],
  '22K': [
    11640, 11665, 11630, 11610, 11655, 11700, 11690, 11720, 11760, 11735, 11710, 11745, 11790, 11820, 11805,
    11780, 11815, 11850, 11880, 11860, 11835, 11870, 11905, 11930, 11910, 11895, 11920, 11965, 11950, 12000,
  ],
  '18K': [
    9520, 9540, 9520, 9500, 9540, 9570, 9560, 9590, 9620, 9600, 9580, 9610, 9650, 9670, 9660, 9640, 9670, 9700,
    9720, 9700, 9680, 9710, 9740, 9760, 9740, 9730, 9750, 9790, 9780, 9820,
  ],
};
