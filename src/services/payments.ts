/**
 * Payments service (demo). Payments are simulated and never open a real payment app.
 * Real version: Razorpay, with money paid straight to the jeweller's account.
 */
import { useMemo } from 'react';

import { brand } from '@/config/brand';
import { demoConfig } from '@/config/demo';
import { gramsForAmount, sumAmounts, sumGrams } from '@/lib/calculations';
import { formatDateTime, toDayKey } from '@/lib/dates';
import { formatGrams, formatINR, formatMobile, formatRate } from '@/lib/format';
import type { Enrolment, Nominee, PaymentMethod, Scheme, SchemeId, Transaction } from '@/lib/types';
import { useAppStore } from '@/store/appStore';

import { delay, nextCounter, pushNotification } from './internal';
import { getScheme, SCHEME_INSTALMENTS } from './schemes';

export type OnlineMethod = Exclude<PaymentMethod, 'cash'>;

export const PAYMENT_METHODS: { id: OnlineMethod; label: string; detail: string; icon: string }[] = [
  { id: 'upi', label: 'UPI', detail: 'Google Pay, PhonePe, Paytm or any UPI app', icon: 'phone-portrait-outline' },
  { id: 'card', label: 'Debit or credit card', detail: 'Visa, Mastercard, RuPay', icon: 'card-outline' },
  { id: 'netbanking', label: 'Net banking', detail: 'All major Indian banks', icon: 'business-outline' },
];

export function methodLabel(method: PaymentMethod): string {
  switch (method) {
    case 'upi':
      return 'UPI';
    case 'card':
      return 'Card';
    case 'netbanking':
      return 'Net banking';
    case 'cash':
      return 'Cash at showroom';
  }
}

export class PaymentFailedError extends Error {
  constructor() {
    super('Your bank declined this payment. No money has been taken from your account.');
  }
}

/** What a payment will add, at today's live 22K rate */
export function usePaymentQuote(amount: number): { amount: number; rate22k: number; grams: number } {
  const rate22k = useAppStore((s) => s.rates.today['22K']);
  return useMemo(() => ({ amount, rate22k, grams: gramsForAmount(amount, rate22k) }), [amount, rate22k]);
}

const REFERENCE_PREFIX: Record<PaymentMethod, string> = { upi: 'UPI', card: 'CARD', netbanking: 'NB', cash: 'CASH' };

/** Adds the next instalment to an account at today's rate and creates its receipt. */
function recordInstalment(enrolmentId: string, method: PaymentMethod): Transaction {
  const state = useAppStore.getState();
  const enrolment = state.enrolments.find((e) => e.id === enrolmentId);
  if (!enrolment) throw new Error('Scheme account not found.');
  const paid = state.transactions.filter((t) => t.enrolmentId === enrolmentId);
  if (paid.length >= SCHEME_INSTALMENTS) throw new Error('All instalments are already paid.');

  const rate22k = state.rates.today['22K'];
  const receipt = nextCounter('receipt');
  const transaction: Transaction = {
    id: `txn-${receipt}`,
    receiptNo: `${brand.code}-R-${receipt}`,
    enrolmentId,
    schemeId: enrolment.schemeId,
    instalmentNo: paid.length + 1,
    amount: enrolment.monthlyAmount,
    rate22k,
    grams: gramsForAmount(enrolment.monthlyAmount, rate22k),
    method,
    reference: `${REFERENCE_PREFIX[method]}${String(Date.now()).slice(-9)}`,
    paidAt: new Date().toISOString(),
  };
  useAppStore.setState((s) => ({ transactions: [...s.transactions, transaction] }));

  const scheme = getScheme(enrolment.schemeId);
  pushNotification({
    type: 'payment',
    title: method === 'cash' ? 'Cash payment recorded' : 'Payment received',
    body: `${formatINR(transaction.amount)} received for instalment ${transaction.instalmentNo} of ${scheme.name}. ${formatGrams(transaction.grams)} of gold added.`,
    link: { pathname: '/receipt/[id]', params: { id: transaction.id } },
  });
  return transaction;
}

/** Pays the next instalment of an existing scheme account. */
export async function payInstalment(input: {
  enrolmentId: string;
  method: OnlineMethod;
  simulateFailure: boolean;
}): Promise<Transaction> {
  await delay(demoConfig.paymentProcessingMs);
  if (input.simulateFailure) throw new PaymentFailedError();
  return recordInstalment(input.enrolmentId, input.method);
}

/** Opens a new scheme account and pays its first instalment in one step. */
export async function joinSchemeAndPay(input: {
  schemeId: SchemeId;
  amount: number;
  nominee: Nominee;
  /** Showroom where the customer will buy their jewellery */
  storeId?: string;
  referralCode?: string;
  method: OnlineMethod;
  simulateFailure: boolean;
}): Promise<{ enrolment: Enrolment; transaction: Transaction }> {
  await delay(demoConfig.paymentProcessingMs);
  if (input.simulateFailure) throw new PaymentFailedError();

  const accountNumber = nextCounter('account');
  const schemeCode = input.schemeId === 'bonus-plus' ? 'BP' : 'SM';
  const now = new Date();
  const enrolment: Enrolment = {
    id: `enr-${accountNumber}`,
    accountNo: `${brand.code}-${schemeCode}-${String(accountNumber).padStart(4, '0')}`,
    schemeId: input.schemeId,
    monthlyAmount: input.amount,
    startDay: toDayKey(now),
    nominee: { ...input.nominee },
    storeId: input.storeId,
    referralCode: input.referralCode?.trim() || undefined,
    joinedAt: now.toISOString(),
  };
  useAppStore.setState((s) => ({ enrolments: [...s.enrolments, enrolment] }));
  const transaction = recordInstalment(enrolment.id, input.method);
  return { enrolment, transaction };
}

/** Jeweller records a cash instalment paid at the showroom (admin preview). */
export async function recordCashInstalment(enrolmentId: string): Promise<Transaction> {
  await delay(demoConfig.networkDelayMs);
  return recordInstalment(enrolmentId, 'cash');
}

export type TransactionView = Transaction & { schemeName: string; accountNo: string };

/** All payments, newest first */
export function useTransactions(): TransactionView[] {
  const transactions = useAppStore((s) => s.transactions);
  const enrolments = useAppStore((s) => s.enrolments);
  return useMemo(() => {
    const accounts = new Map(enrolments.map((e) => [e.id, e.accountNo]));
    return [...transactions]
      .sort((a, b) => b.paidAt.localeCompare(a.paidAt))
      .map((t) => ({ ...t, schemeName: getScheme(t.schemeId).name, accountNo: accounts.get(t.enrolmentId) ?? '' }));
  }, [transactions, enrolments]);
}

export type ReceiptView = {
  transaction: Transaction;
  scheme: Scheme;
  enrolment: Enrolment | undefined;
  customerName: string;
  customerMobile: string;
  /** Account totals including this payment (not later ones) */
  totalPaidAfter: number;
  totalGramsAfter: number;
  instalments: number;
};

export function useReceipt(transactionId: string | undefined): ReceiptView | undefined {
  const transactions = useAppStore((s) => s.transactions);
  const enrolments = useAppStore((s) => s.enrolments);
  const profile = useAppStore((s) => s.profile);
  return useMemo(() => {
    const transaction = transactions.find((t) => t.id === transactionId);
    if (!transaction) return undefined;
    const upToThis = transactions.filter(
      (t) => t.enrolmentId === transaction.enrolmentId && t.instalmentNo <= transaction.instalmentNo,
    );
    return {
      transaction,
      scheme: getScheme(transaction.schemeId),
      enrolment: enrolments.find((e) => e.id === transaction.enrolmentId),
      customerName: profile.name,
      customerMobile: profile.mobile,
      totalPaidAfter: sumAmounts(upToThis.map((t) => t.amount)),
      totalGramsAfter: sumGrams(upToThis.map((t) => t.grams)),
      instalments: SCHEME_INSTALMENTS,
    };
  }, [transactions, enrolments, profile, transactionId]);
}

/** Plain-text receipt for the system share sheet */
export function receiptShareText(view: ReceiptView): string {
  const t = view.transaction;
  return [
    `${brand.name} payment receipt (DEMO)`,
    `Receipt no: ${t.receiptNo}`,
    `Date: ${formatDateTime(t.paidAt)}`,
    `Customer: ${view.customerName}${view.customerMobile ? `, ${formatMobile(view.customerMobile)}` : ''}`,
    `Scheme: ${view.scheme.name} (${view.enrolment?.accountNo ?? ''})`,
    `Instalment: ${t.instalmentNo} of ${view.instalments}`,
    `Amount: ${formatINR(t.amount)} via ${methodLabel(t.method)}`,
    `22K rate: ${formatRate(t.rate22k)}`,
    `Gold added: ${formatGrams(t.grams)}`,
    `Total saved: ${formatGrams(view.totalGramsAfter)} (${formatINR(view.totalPaidAfter)} paid)`,
    `Reference: ${t.reference}`,
    '',
    'This is a demo receipt. No real payment was made.',
  ].join('\n');
}
