/**
 * Vouchers (demo): offers given to the customer.
 * Real version: issued by the shop's billing system and stored in Supabase Postgres.
 */
import { useMemo } from 'react';

import type { Voucher, VoucherStatus } from '@/lib/types';
import { useAppStore } from '@/store/appStore';

export const VOUCHER_TABS: { value: VoucherStatus; label: string }[] = [
  { value: 'active', label: 'Active' },
  { value: 'expired', label: 'Expired' },
  { value: 'redeemed', label: 'Redeemed' },
];

export function useVouchers(status: VoucherStatus): Voucher[] {
  const vouchers = useAppStore((s) => s.vouchers);
  return useMemo(() => vouchers.filter((v) => v.status === status), [vouchers, status]);
}

export function useActiveVoucherCount(): number {
  const vouchers = useAppStore((s) => s.vouchers);
  return useMemo(() => vouchers.filter((v) => v.status === 'active').length, [vouchers]);
}
