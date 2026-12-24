/**
 * Jeweller admin preview (demo). Totals are calculated from the data, never typed in.
 * Real version: a staff login with the same screens backed by Supabase Postgres.
 */
import { useMemo } from 'react';

import { SHOP_CUSTOMERS } from '@/data/customers';
import { instalmentDueDay, overdueInstalments } from '@/lib/calculations';
import { addDays, addMonths, toDayKey } from '@/lib/dates';
import type { SchemeId } from '@/lib/types';
import { useAppStore } from '@/store/appStore';

import { buildEnrolmentView, getScheme, SCHEME_INSTALMENTS } from './schemes';

export type AdminCustomerRow = {
  id: string;
  name: string;
  city: string;
  mobile: string;
  schemeName: string;
  accountLabel: string;
  monthlyAmount: number;
  paidCount: number;
  instalments: number;
  overdue: number;
  nextDueDay: string | undefined;
  isMatured: boolean;
  isDemoCustomer: boolean;
};

type Payment = { day: string; amount: number };

type AdminAccount = AdminCustomerRow & { payments: Payment[] };

function useAdminAccounts(): AdminAccount[] {
  const profile = useAppStore((s) => s.profile);
  const enrolments = useAppStore((s) => s.enrolments);
  const transactions = useAppStore((s) => s.transactions);
  const rate22k = useAppStore((s) => s.rates.today['22K']);

  return useMemo(() => {
    const now = new Date();
    const today = toDayKey(now);

    // The logged-in customer: one row per scheme account, from live data
    const demoRows: AdminAccount[] = enrolments.map((e) => {
      const view = buildEnrolmentView(e, transactions, rate22k);
      return {
        id: `you-${e.id}`,
        name: profile.name,
        city: profile.city,
        mobile: profile.mobile,
        schemeName: view.scheme.name,
        accountLabel: e.accountNo,
        monthlyAmount: e.monthlyAmount,
        paidCount: view.totals.paidCount,
        instalments: SCHEME_INSTALMENTS,
        overdue: overdueInstalments({
          startDay: e.startDay,
          paidCount: view.totals.paidCount,
          instalments: SCHEME_INSTALMENTS,
          today,
        }),
        nextDueDay: view.next?.dueDay,
        isMatured: view.isMatured,
        isDemoCustomer: true,
        payments: view.transactions.map((t) => ({ day: toDayKey(new Date(t.paidAt)), amount: t.amount })),
      };
    });

    // Other invented customers: schedules computed relative to today
    const otherRows: AdminAccount[] = SHOP_CUSTOMERS.map((c) => {
      const nextDue = addDays(now, c.nextDueOffsetDays);
      const startDay = toDayKey(addMonths(nextDue, -c.paidCount));
      const isMatured = c.paidCount >= SCHEME_INSTALMENTS;
      const payments: Payment[] = Array.from({ length: c.paidCount }, (_, i) => ({
        day: instalmentDueDay(startDay, i + 1),
        amount: c.monthlyAmount,
      })).filter((p) => p.day <= today);
      return {
        id: c.id,
        name: c.name,
        city: c.city,
        mobile: c.mobile,
        schemeName: getScheme(c.schemeId as SchemeId).name,
        accountLabel: `${c.schemeId === 'bonus-plus' ? 'BP' : 'SM'}-${c.id.slice(1).padStart(4, '0')}`,
        monthlyAmount: c.monthlyAmount,
        paidCount: c.paidCount,
        instalments: SCHEME_INSTALMENTS,
        overdue: overdueInstalments({ startDay, paidCount: c.paidCount, instalments: SCHEME_INSTALMENTS, today }),
        nextDueDay: isMatured ? undefined : instalmentDueDay(startDay, c.paidCount + 1),
        isMatured,
        isDemoCustomer: false,
        payments,
      };
    });

    return [...demoRows, ...otherRows];
  }, [profile, enrolments, transactions, rate22k]);
}

/** Customer list with scheme progress: overdue first, then by name */
export function useAdminCustomers(): AdminCustomerRow[] {
  const accounts = useAdminAccounts();
  return useMemo(
    () =>
      [...accounts].sort((a, b) => {
        if (a.isDemoCustomer !== b.isDemoCustomer) return a.isDemoCustomer ? -1 : 1;
        if (a.overdue > 0 !== b.overdue > 0) return a.overdue > 0 ? -1 : 1;
        return a.name.localeCompare(b.name);
      }),
    [accounts],
  );
}

export type AdminSummary = {
  customers: number;
  activeSchemes: number;
  collectedThisMonth: number;
  paymentsThisMonth: number;
  overdueInstalments: number;
  overdueCustomers: number;
};

export function useAdminSummary(): AdminSummary {
  const accounts = useAdminAccounts();
  return useMemo(() => {
    const monthPrefix = toDayKey(new Date()).slice(0, 7);
    const thisMonth = accounts.flatMap((a) => a.payments).filter((p) => p.day.startsWith(monthPrefix));
    const customerKeys = new Set(accounts.map((a) => (a.isDemoCustomer ? 'demo-customer' : a.id)));
    const overdueKeys = new Set(accounts.filter((a) => a.overdue > 0).map((a) => (a.isDemoCustomer ? 'demo-customer' : a.id)));
    return {
      customers: customerKeys.size,
      activeSchemes: accounts.filter((a) => !a.isMatured).length,
      collectedThisMonth: thisMonth.reduce((sum, p) => sum + p.amount, 0),
      paymentsThisMonth: thisMonth.length,
      overdueInstalments: accounts.reduce((sum, a) => sum + a.overdue, 0),
      overdueCustomers: overdueKeys.size,
    };
  }, [accounts]);
}
