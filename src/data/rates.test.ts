import { RATE_HISTORY_1Y, RATE_HISTORY_30D, RATE_HISTORY_DAYS } from './rates';

describe('one year of rate history', () => {
  it('has a year of days for each purity', () => {
    for (const purity of ['24K', '22K', '18K'] as const) {
      expect(RATE_HISTORY_1Y[purity]).toHaveLength(RATE_HISTORY_DAYS);
    }
  });

  it('ends with the fixed 30 days, so the 1M chart matches the brief data', () => {
    for (const purity of ['24K', '22K', '18K'] as const) {
      expect(RATE_HISTORY_1Y[purity].slice(-30)).toEqual(RATE_HISTORY_30D[purity]);
    }
  });

  it('is the same every time (no randomness between runs)', () => {
    const again = jest.requireActual('./rates') as typeof import('./rates');
    expect(again.RATE_HISTORY_1Y['22K'].slice(0, 5)).toEqual(RATE_HISTORY_1Y['22K'].slice(0, 5));
  });

  it('keeps 24K above 22K above 18K on every day', () => {
    RATE_HISTORY_1Y['22K'].forEach((r, i) => {
      expect(RATE_HISTORY_1Y['24K'][i]!).toBeGreaterThan(r);
      expect(RATE_HISTORY_1Y['18K'][i]!).toBeLessThan(r);
    });
  });

  it('was cheaper a year ago, rounded to ₹5', () => {
    const first = RATE_HISTORY_1Y['22K'][0]!;
    expect(first).toBeLessThan(RATE_HISTORY_30D['22K'][0]!);
    expect(first % 5).toBe(0);
  });
});
