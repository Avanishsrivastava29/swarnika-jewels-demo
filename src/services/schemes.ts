/**
 * Schemes service (demo).
 * Real version: scheme definitions and customer accounts in Supabase Postgres.
 */
import { useMemo } from 'react';

import { demoConfig } from '@/config/demo';
import { GOLD_BOOKING_ADVANCE_PCT, SCHEMES, SWARNA_MAKING_WAIVER_PCT } from '@/data/schemes';
import {
  bonusExample,
  bookingAdvance,
  bookingPayable,
  buildSchedule,
  enrolmentTotals,
  gramsToRupees,
  maturityDay,
  swarnaExample,
  type EnrolmentTotals,
} from '@/lib/calculations';
import { toDayKey } from '@/lib/dates';
import { formatINR } from '@/lib/format';
import type { Enrolment, InstalmentRow, Scheme, SchemeId, Transaction } from '@/lib/types';
import { useAppStore } from '@/store/appStore';

export const SCHEME_INSTALMENTS = demoConfig.schemeInstalments;
export { GOLD_BOOKING_ADVANCE_PCT, SWARNA_MAKING_WAIVER_PCT };

export function useSchemes(): Scheme[] {
  return SCHEMES;
}

export function useScheme(id: string | undefined): Scheme | undefined {
  return SCHEMES.find((s) => s.id === id);
}

export function getScheme(id: SchemeId): Scheme {
  const scheme = SCHEMES.find((s) => s.id === id);
  if (!scheme) throw new Error(`Unknown scheme ${id}`);
  return scheme;
}

export type EnrolmentView = {
  enrolment: Enrolment;
  scheme: Scheme;
  /** Oldest first */
  transactions: Transaction[];
  totals: EnrolmentTotals;
  schedule: InstalmentRow[];
  /** The next instalment to pay, if any */
  next: InstalmentRow | undefined;
  maturityDay: string;
  isMatured: boolean;
  instalments: number;
};

export function buildEnrolmentView(
  enrolment: Enrolment,
  allTransactions: readonly Transaction[],
  todayRate22k: number,
): EnrolmentView {
  const transactions = allTransactions
    .filter((t) => t.enrolmentId === enrolment.id)
    .sort((a, b) => a.instalmentNo - b.instalmentNo);
  const schedule = buildSchedule({
    startDay: enrolment.startDay,
    monthlyAmount: enrolment.monthlyAmount,
    instalments: SCHEME_INSTALMENTS,
    transactions,
  });
  const next = schedule.find((r) => r.status === 'due');
  return {
    enrolment,
    scheme: getScheme(enrolment.schemeId),
    transactions,
    totals: enrolmentTotals(transactions, todayRate22k),
    schedule,
    next,
    maturityDay: maturityDay(enrolment.startDay, SCHEME_INSTALMENTS),
    isMatured: !next,
    instalments: SCHEME_INSTALMENTS,
  };
}

/** The customer's scheme accounts, newest first */
export function useMyEnrolments(): EnrolmentView[] {
  const enrolments = useAppStore((s) => s.enrolments);
  const transactions = useAppStore((s) => s.transactions);
  const rate22k = useAppStore((s) => s.rates.today['22K']);
  return useMemo(
    () =>
      [...enrolments]
        .sort((a, b) => b.joinedAt.localeCompare(a.joinedAt))
        .map((e) => buildEnrolmentView(e, transactions, rate22k)),
    [enrolments, transactions, rate22k],
  );
}

export function useEnrolment(id: string | undefined): EnrolmentView | undefined {
  const all = useMyEnrolments();
  return all.find((v) => v.enrolment.id === id);
}

/** Validation message for a chosen instalment amount, or null when it is fine */
export function instalmentAmountError(scheme: Scheme, amount: number): string | null {
  if (!Number.isFinite(amount) || amount <= 0) return 'Enter an amount.';
  if (amount < scheme.minInstalment || amount > scheme.maxInstalment) {
    return `Choose between ${formatINR(scheme.minInstalment)} and ${formatINR(scheme.maxInstalment)}.`;
  }
  if (amount % 100 !== 0) return 'Use a whole amount in hundreds, such as ₹5,000.';
  return null;
}

export type SchemeExample =
  | { kind: 'swarna'; monthly: number; rate22k: number; totalPaid: number; grams: number; goldValue: number; makingSaved: number }
  | { kind: 'bonus'; monthly: number; totalPaid: number; bonus: number; buyingValue: number }
  | {
      kind: 'booking';
      grams: number;
      bookedRate: number;
      bookedValue: number;
      advance: number;
      higherRate: number;
      payIfHigher: number;
      lowerRate: number;
      payIfLower: number;
    };

/** A worked example for the scheme details screen, using today's live 22K rate */
export function useSchemeExample(schemeId: SchemeId, monthly = 5000): SchemeExample {
  const rate22k = useAppStore((s) => s.rates.today['22K']);
  return useMemo((): SchemeExample => {
    if (schemeId === 'swarna-monthly') {
      return {
        kind: 'swarna',
        monthly,
        rate22k,
        ...swarnaExample(monthly, rate22k, SCHEME_INSTALMENTS, SWARNA_MAKING_WAIVER_PCT),
      };
    }
    if (schemeId === 'bonus-plus') {
      return { kind: 'bonus', monthly, ...bonusExample(monthly, SCHEME_INSTALMENTS) };
    }
    const grams = 10;
    const bookedValue = gramsToRupees(grams, rate22k);
    const higherRate = rate22k + 400;
    const lowerRate = rate22k - 200;
    return {
      kind: 'booking',
      grams,
      bookedRate: rate22k,
      bookedValue,
      advance: bookingAdvance(bookedValue, GOLD_BOOKING_ADVANCE_PCT),
      higherRate,
      payIfHigher: bookingPayable(grams, rate22k, higherRate),
      lowerRate,
      payIfLower: bookingPayable(grams, rate22k, lowerRate),
    };
  }, [schemeId, monthly, rate22k]);
}

/** Today's day key, for status text like "due in 5 days" */
export function todayForSchemes(): string {
  return toDayKey(new Date());
}

export type PlanStatus = 'active' | 'matured' | 'lapsed' | 'closed';

export const PLAN_FILTERS: { value: PlanStatus; label: string }[] = [
  { value: 'active', label: 'Active' },
  { value: 'matured', label: 'Matured' },
  { value: 'lapsed', label: 'Lapsed' },
  { value: 'closed', label: 'Closed' },
];

/**
 * Status of a plan for the My Plans filter. Matured: all instalments paid.
 * Lapsed: three or more instalments missed. Closed: redeemed at a showroom (not possible in the demo).
 */
export function planStatus(view: EnrolmentView, today: string): PlanStatus {
  if (view.isMatured) return 'matured';
  const missed = view.schedule.filter((r) => r.status !== 'paid' && r.dueDay < today).length;
  if (missed >= 3) return 'lapsed';
  return 'active';
}
