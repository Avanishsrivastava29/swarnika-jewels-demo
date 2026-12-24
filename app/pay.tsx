import { Ionicons } from '@expo/vector-icons';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, BackHandler, Pressable, StyleSheet, Switch, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { DemoBadge } from '@/components/Badges';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { EmptyState } from '@/components/Illustrations';
import { LoginGate } from '@/components/LoginGate';
import { Note } from '@/components/Misc';
import { Divider, KeyValue } from '@/components/Rows';
import { Screen } from '@/components/Screen';
import { colors, radius, space } from '@/config/theme';
import { formatDateTime } from '@/lib/dates';
import { formatGrams, formatINR, formatRate } from '@/lib/format';
import type { SchemeId } from '@/lib/types';
import {
  joinSchemeAndPay,
  methodLabel,
  PAYMENT_METHODS,
  PaymentFailedError,
  payInstalment,
  usePaymentQuote,
  useReceipt,
  type OnlineMethod,
} from '@/services/payments';
import { SCHEME_INSTALMENTS, useEnrolment, useScheme } from '@/services/schemes';

type Phase = 'summary' | 'processing' | 'success' | 'failed';
type Params = {
  enrolmentId?: string;
  mode?: string;
  schemeId?: string;
  amount?: string;
  nomineeName?: string;
  nomineeRelation?: string;
  storeId?: string;
  referralCode?: string;
};

/** Simulated payment: summary, method, 2-second processing, then success or failure. */
export default function PayScreen() {
  return (
    <LoginGate title="Payment" body="Log in to pay your instalment.">
      <Pay />
    </LoginGate>
  );
}

function Pay() {
  const params = useLocalSearchParams<Params>();
  const isJoin = params.mode === 'join';
  const existing = useEnrolment(isJoin ? undefined : params.enrolmentId);
  const joinScheme = useScheme(isJoin ? params.schemeId : undefined);
  const scheme = isJoin ? joinScheme : existing?.scheme;
  const [frozen] = useState(() => ({
    amount: isJoin ? Number(params.amount ?? 0) : (existing?.next?.amount ?? 0),
    instalmentNo: isJoin ? 1 : (existing?.next?.no ?? 0),
  }));
  const quote = usePaymentQuote(frozen.amount);

  const [method, setMethod] = useState<OnlineMethod>('upi');
  const [simulateFailure, setSimulateFailure] = useState(false);
  const [phase, setPhase] = useState<Phase>('summary');
  const [failReason, setFailReason] = useState('');
  const [result, setResult] = useState<{ transactionId: string; enrolmentId: string } | null>(null);
  const receipt = useReceipt(result?.transactionId);
  const newAccount = useEnrolment(result?.enrolmentId);

  // Android back: blocked while processing. After joining, it leaves the finished join flow instead of returning to it.
  useEffect(() => {
    if (phase !== 'processing' && !(phase === 'success' && isJoin)) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (phase === 'success') router.dismissAll();
      return true;
    });
    return () => sub.remove();
  }, [phase, isJoin]);

  if (!scheme || frozen.amount <= 0 || (!isJoin && !existing)) {
    return (
      <Screen>
        <EmptyState
          icon="checkmark-done-outline"
          title="Nothing to pay"
          body="There is no instalment due on this account."
          action="Back to home"
          onAction={() => router.navigate('/home')}
        />
      </Screen>
    );
  }

  const pay = async (failThisTime: boolean) => {
    setPhase('processing');
    try {
      if (isJoin) {
        const r = await joinSchemeAndPay({
          schemeId: scheme.id as SchemeId,
          amount: frozen.amount,
          nominee: { name: params.nomineeName ?? '', relation: params.nomineeRelation ?? '' },
          storeId: params.storeId,
          referralCode: params.referralCode,
          method,
          simulateFailure: failThisTime,
        });
        setResult({ transactionId: r.transaction.id, enrolmentId: r.enrolment.id });
      } else if (existing) {
        const t = await payInstalment({ enrolmentId: existing.enrolment.id, method, simulateFailure: failThisTime });
        setResult({ transactionId: t.id, enrolmentId: t.enrolmentId });
      }
      setPhase('success');
    } catch (e) {
      setFailReason(e instanceof PaymentFailedError ? e.message : 'Something went wrong. No money has been taken.');
      setPhase('failed');
    }
  };

  const header = (
    <Stack.Screen
      options={{
        // No way back into a finished or running payment
        headerBackVisible: phase !== 'processing' && phase !== 'success',
        gestureEnabled: phase !== 'processing' && phase !== 'success',
        headerRight: () => <DemoBadge />,
      }}
    />
  );

  if (phase === 'processing') {
    return (
      <Screen scroll={false}>
        {header}
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={colors.primary} />
          <AppText variant="heading" align="center">
            Processing your payment
          </AppText>
          <AppText variant="body" color={colors.textMuted} align="center">
            {formatINR(frozen.amount)} by {methodLabel(method)}. Please don’t close the app.
          </AppText>
        </View>
      </Screen>
    );
  }

  if (phase === 'failed') {
    return (
      <Screen
        title="Payment failed"
        footer={
          <>
            <Button
              title="Try again"
              icon="refresh"
              onPress={() => {
                setSimulateFailure(false);
                void pay(false);
              }}
            />
            <Button title="Choose another method" variant="secondary" onPress={() => setPhase('summary')} />
          </>
        }
      >
        {header}
        <View style={styles.resultHead}>
          <View style={[styles.resultIcon, { backgroundColor: colors.dangerSoft }]}>
            <Ionicons name="close" size={44} color={colors.danger} />
          </View>
          <AppText variant="title" align="center">
            Payment failed
          </AppText>
          <AppText variant="body" color={colors.textMuted} align="center">
            {failReason}
          </AppText>
        </View>
        <Card>
          <KeyValue label="Amount" value={formatINR(frozen.amount)} />
          <KeyValue label="Method" value={methodLabel(method)} />
          <KeyValue label="Scheme" value={scheme.name} />
        </Card>
        <View style={styles.gapTop}>
          <Note icon="flask-outline" tone="warning">
            Demo: this failure was simulated. Try again will succeed.
          </Note>
        </View>
        <Button title="Cancel" variant="ghost" onPress={() => router.back()} style={styles.gapTop} />
      </Screen>
    );
  }

  if (phase === 'success' && receipt) {
    const t = receipt.transaction;
    return (
      <Screen
        footer={
          isJoin ? (
            <>
              <Button
                title="View my scheme"
                onPress={() => {
                  router.dismissAll();
                  router.push({ pathname: '/my-scheme/[id]', params: { id: t.enrolmentId } });
                }}
              />
              <Button
                title="View receipt"
                variant="secondary"
                onPress={() => {
                  router.dismissAll();
                  router.push({ pathname: '/receipt/[id]', params: { id: t.id } });
                }}
              />
            </>
          ) : (
            <>
              <Button
                title="View receipt"
                icon="receipt-outline"
                onPress={() => router.replace({ pathname: '/receipt/[id]', params: { id: t.id } })}
              />
              <Button title="Done" variant="secondary" onPress={() => router.back()} />
            </>
          )
        }
      >
        {header}
        <View style={styles.resultHead}>
          <View style={[styles.resultIcon, { backgroundColor: colors.successSoft }]}>
            <Ionicons name="checkmark" size={46} color={colors.success} />
          </View>
          <AppText variant="title" align="center">
            {isJoin ? `Welcome to ${scheme.name}` : 'Payment successful'}
          </AppText>
          <AppText variant="number" color={colors.primary} align="center">
            {formatINR(t.amount)}
          </AppText>
          <AppText variant="bodyStrong" color={colors.success} align="center">
            {formatGrams(t.grams)} of gold added
          </AppText>
        </View>
        <Card>
          {isJoin && newAccount ? <KeyValue label="Account number" value={newAccount.enrolment.accountNo} /> : null}
          <KeyValue label="Receipt number" value={t.receiptNo} />
          <KeyValue label="Date" value={formatDateTime(t.paidAt)} />
          <KeyValue label="Instalment" value={`${t.instalmentNo} of ${SCHEME_INSTALMENTS}`} />
          <KeyValue label="22K rate used" value={formatRate(t.rate22k)} />
          <Divider />
          <KeyValue label="Total gold saved" value={formatGrams(receipt.totalGramsAfter)} emphasis />
          <KeyValue label="Total paid" value={formatINR(receipt.totalPaidAfter)} />
        </Card>
      </Screen>
    );
  }

  // Summary
  return (
    <Screen
      title="Payment"
      footer={
        <>
          <Button title={`Pay ${formatINR(frozen.amount)}`} icon="lock-closed-outline" onPress={() => pay(simulateFailure)} />
          <AppText variant="small" align="center">
            Simulated payment. No money is taken and no payment app opens.
          </AppText>
        </>
      }
    >
      {header}
      <Card accentTop>
        <AppText variant="label">Amount to pay</AppText>
        <AppText variant="number" style={styles.amount}>
          {formatINR(frozen.amount)}
        </AppText>
        <KeyValue label="Scheme" value={scheme.name} />
        {!isJoin && existing ? <KeyValue label="Account" value={existing.enrolment.accountNo} /> : null}
        <KeyValue label="Instalment" value={`${frozen.instalmentNo} of ${SCHEME_INSTALMENTS}`} />
        <Divider />
        <KeyValue label="Today’s 22K rate" value={formatRate(quote.rate22k)} />
        <KeyValue label="Gold to be added" value={formatGrams(quote.grams)} emphasis valueColor={colors.primary} />
      </Card>

      <AppText variant="heading" style={styles.sectionTitle}>
        Pay with
      </AppText>
      <View style={styles.methods} accessibilityRole="radiogroup">
        {PAYMENT_METHODS.map((m) => {
          const selected = method === m.id;
          return (
            <Pressable
              key={m.id}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              accessibilityLabel={`${m.label}. ${m.detail}`}
              onPress={() => setMethod(m.id)}
              style={[styles.method, selected ? styles.methodOn : null]}
            >
              <View style={styles.methodIcon}>
                <Ionicons name={m.icon as 'card-outline'} size={22} color={colors.primary} />
              </View>
              <View style={styles.flex}>
                <AppText variant="bodyStrong">{m.label}</AppText>
                <AppText variant="small">{m.detail}</AppText>
              </View>
              <View style={[styles.radio, selected ? styles.radioOn : null]}>
                {selected ? <View style={styles.radioDot} /> : null}
              </View>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.failRow}>
        <View style={styles.flex}>
          <AppText variant="bodyStrong">Simulate failed payment</AppText>
          <AppText variant="small">Demo only: shows what happens when a bank declines.</AppText>
        </View>
        <Switch
          value={simulateFailure}
          onValueChange={setSimulateFailure}
          trackColor={{ false: colors.border, true: colors.danger }}
          thumbColor={colors.surface}
          accessibilityLabel="Simulate failed payment"
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  gapTop: { marginTop: space.lg },
  amount: { marginTop: 2, marginBottom: space.sm },
  sectionTitle: { marginTop: space.xxl, marginBottom: space.md },
  methods: { gap: space.sm },
  method: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    padding: space.lg,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    borderColor: colors.ink,
    backgroundColor: colors.surface,
    minHeight: 72,
  },
  methodOn: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
  methodIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radio: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.textMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOn: { borderColor: colors.primary },
  radioDot: { width: 12, height: 12, borderRadius: 6, backgroundColor: colors.primary },
  failRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    marginTop: space.xl,
    padding: space.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.warning,
    backgroundColor: colors.warningSoft,
  },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.lg, padding: space.xl },
  resultHead: { alignItems: 'center', gap: space.sm, marginVertical: space.xl },
  resultIcon: { width: 84, height: 84, borderRadius: 42, alignItems: 'center', justifyContent: 'center', marginBottom: space.sm },
});
