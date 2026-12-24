import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { EmptyState } from '@/components/Illustrations';
import { Note } from '@/components/Misc';
import { KeyValue } from '@/components/Rows';
import { Screen } from '@/components/Screen';
import { colors, hardEdge, radius, space } from '@/config/theme';
import { formatDate } from '@/lib/dates';
import { formatGrams, formatINR, formatRate, ordinal } from '@/lib/format';
import type { Transaction } from '@/lib/types';
import { recordCashInstalment, usePaymentQuote } from '@/services/payments';
import { useProfile } from '@/services/profile';
import { SCHEME_INSTALMENTS, useMyEnrolments } from '@/services/schemes';

/** Staff record an instalment paid in cash at the counter */
export default function AdminCash() {
  const profile = useProfile();
  const active = useMyEnrolments().filter((v) => v.next);
  const [selectedId, setSelectedId] = useState<string | undefined>(active[0]?.enrolment.id);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<Transaction | null>(null);
  const selected = active.find((v) => v.enrolment.id === selectedId) ?? active[0];
  const quote = usePaymentQuote(selected?.enrolment.monthlyAmount ?? 0);

  if (done) {
    return (
      <Screen
        footer={
          <View style={styles.footer}>
            <Button
              title="View receipt"
              icon="receipt-outline"
              onPress={() => router.push({ pathname: '/receipt/[id]', params: { id: done.id } })}
            />
            <Button title="Back to dashboard" variant="secondary" onPress={() => router.back()} />
          </View>
        }
      >
        <View style={styles.success}>
          <View style={styles.tick}>
            <Ionicons name="checkmark" size={40} color={colors.textOnPrimary} />
          </View>
          <AppText variant="title" align="center">
            Cash instalment recorded
          </AppText>
          <AppText variant="body" align="center" color={colors.textMuted}>
            {profile.name} will see this payment in their passbook and scheme straight away.
          </AppText>
        </View>
        <Card>
          <KeyValue label="Receipt" value={done.receiptNo} />
          <KeyValue label="Instalment" value={`${ordinal(done.instalmentNo)} of ${SCHEME_INSTALMENTS}`} />
          <KeyValue label="Amount" value={formatINR(done.amount)} />
          <KeyValue label="22K rate" value={formatRate(done.rate22k)} />
          <KeyValue label="Gold added" value={formatGrams(done.grams)} emphasis />
        </Card>
      </Screen>
    );
  }

  if (!selected) {
    return (
      <Screen title="Cash payment">
        <EmptyState
          icon="checkmark-done-outline"
          title="Nothing due"
          body={`${profile.name} has no instalments left to pay.`}
          action="Back to dashboard"
          onAction={() => router.back()}
        />
      </Screen>
    );
  }

  const record = async () => {
    setError(null);
    setSaving(true);
    try {
      const t = await recordCashInstalment(selected.enrolment.id);
      setDone(t);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not record the payment.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen
      title="Cash payment"
      footer={<Button title={`Record ${formatINR(quote.amount)} cash`} icon="cash-outline" onPress={record} loading={saving} />}
    >
      <AppText variant="subheading">Customer</AppText>
      <AppText variant="body" style={styles.gapBottom}>
        {profile.name}, {profile.city}
      </AppText>

      <AppText variant="subheading">Scheme account</AppText>
      <View style={styles.options}>
        {active.map((v) => {
          const isSelected = v.enrolment.id === selected.enrolment.id;
          return (
            <Pressable
              key={v.enrolment.id}
              accessibilityRole="radio"
              accessibilityState={{ selected: isSelected }}
              onPress={() => setSelectedId(v.enrolment.id)}
              style={[styles.option, isSelected ? styles.optionSelected : null]}
            >
              <Ionicons name={isSelected ? 'radio-button-on' : 'radio-button-off'} size={22} color={colors.primary} />
              <View style={styles.flex}>
                <AppText variant="bodyStrong">{v.scheme.name}</AppText>
                <AppText variant="small">
                  {v.enrolment.accountNo} · {v.totals.paidCount} of {v.instalments} paid
                </AppText>
              </View>
            </Pressable>
          );
        })}
      </View>

      <Card accentTop>
        <KeyValue label="Instalment" value={`${ordinal(selected.next!.no)} of ${selected.instalments}`} />
        <KeyValue label="Due date" value={formatDate(selected.next!.dueDay)} />
        <KeyValue label="Amount" value={formatINR(quote.amount)} />
        <KeyValue label="Today’s 22K rate" value={formatRate(quote.rate22k)} />
        <KeyValue label="Gold to add" value={formatGrams(quote.grams)} emphasis />
      </Card>

      {error ? (
        <View style={styles.gapTop}>
          <Note icon="alert-circle-outline" tone="danger">
            {error}
          </Note>
        </View>
      ) : null}
      <View style={styles.gapTop}>
        <Note>
          In this demo, cash can be recorded for the customer logged in on this phone. The other customers in the list are sample
          rows.
        </Note>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  footer: { gap: space.sm },
  gapBottom: { marginBottom: space.lg },
  gapTop: { marginTop: space.lg },
  options: { gap: space.sm, marginTop: space.sm, marginBottom: space.lg },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    padding: space.md,
    minHeight: 64,
    borderRadius: radius.lg,
    ...hardEdge,
    backgroundColor: colors.surface,
  },
  optionSelected: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
  success: { alignItems: 'center', gap: space.md, paddingVertical: space.xl },
  tick: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.success,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
