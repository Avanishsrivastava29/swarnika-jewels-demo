/**
 * Rates service (demo).
 * Real version: rates entered by the jeweller in an admin panel, or a gold rate feed.
 */
import { useMemo } from 'react';

import { RATE_HISTORY_30D } from '@/data/rates';
import { demoConfig } from '@/config/demo';
import { deriveRatesFrom22k, rateChange } from '@/lib/calculations';
import { addDays, toDayKey } from '@/lib/dates';
import { formatINR } from '@/lib/format';
import type { GoldPurity, Purity, RatePoint, Rates } from '@/lib/types';
import { useAppStore } from '@/store/appStore';

import { delay, pushNotification } from './internal';

export const PURITIES: Purity[] = ['24K', '22K', '18K', 'Silver'];
export const GOLD_PURITIES: GoldPurity[] = ['24K', '22K', '18K'];

export function purityLabel(purity: Purity): string {
  return purity === 'Silver' ? 'Silver' : `Gold ${purity}`;
}

export type RateView = {
  today: Rates;
  yesterday: Rates;
  updatedAt: string;
  change: Record<Purity, { amount: number; percent: number }>;
};

/** Today's rates with the change from yesterday. Updates live when the jeweller changes a rate. */
export function useRates(): RateView {
  const rates = useAppStore((s) => s.rates);
  return useMemo(() => {
    const change = {} as RateView['change'];
    for (const p of PURITIES) change[p] = rateChange(rates.today[p], rates.yesterday[p]);
    return { ...rates, change };
  }, [rates]);
}

/** Today's rate for one purity, for non-hook code paths */
export function getTodayRate(purity: Purity): number {
  return useAppStore.getState().rates.today[purity];
}

/** 30 days of history ending today. The last point always shows today's live rate. */
export function useRateHistory(purity: GoldPurity): RatePoint[] {
  const todayRate = useAppStore((s) => s.rates.today[purity]);
  return useMemo(() => {
    const series = RATE_HISTORY_30D[purity];
    const now = new Date();
    return series.map((rate, index) => ({
      day: toDayKey(addDays(now, index - (series.length - 1))),
      rate: index === series.length - 1 ? todayRate : rate,
    }));
  }, [purity, todayRate]);
}

/** Suggested 24K and 18K rates from a 22K rate, rounded to ₹5 */
export function suggestRatesFrom22k(rate22k: number): { '24K': number; '18K': number } {
  return deriveRatesFrom22k(rate22k);
}

/** Validation for the jeweller's rate form, or null when the rates look right */
export function rateUpdateError(next: Rates): string | null {
  for (const p of PURITIES) {
    const v = next[p];
    if (!Number.isInteger(v) || v <= 0) return `Enter today’s ${purityLabel(p)} rate in whole rupees per gram.`;
  }
  if (next['22K'] < 1000 || next['22K'] > 100000) return 'The 22K rate looks wrong. Check it is the price for 1 gram.';
  if (!(next['24K'] > next['22K'] && next['22K'] > next['18K'])) return '24K should cost more than 22K, and 22K more than 18K.';
  if (next.Silver >= next['18K']) return 'The silver rate should be lower than the gold rates.';
  return null;
}

/** Jeweller sets today's rates. Customers see the change at once; past instalments keep their rate. */
export async function updateTodayRates(next: Rates): Promise<void> {
  const error = rateUpdateError(next);
  if (error) throw new Error(error);
  await delay(demoConfig.networkDelayMs / 2);
  const { rates } = useAppStore.getState();
  useAppStore.setState({ rates: { ...rates, today: { ...next }, updatedAt: new Date().toISOString() } });
  const diff = next['22K'] - rates.yesterday['22K'];
  const direction = diff > 0 ? `up ${formatINR(diff)}` : diff < 0 ? `down ${formatINR(-diff)}` : 'unchanged';
  pushNotification({
    type: 'rate',
    title: 'Gold rate updated',
    body: `22K gold is now ${formatINR(next['22K'])}/g, ${direction} from yesterday.`,
    link: { pathname: '/rates' },
  });
}
