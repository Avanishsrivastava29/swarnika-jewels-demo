import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Card } from '@/components/Card';
import { Chip } from '@/components/Chip';
import { EmptyState } from '@/components/Illustrations';
import { LoginGate } from '@/components/LoginGate';
import { Screen } from '@/components/Screen';
import { colors, hardEdge, radius, space } from '@/config/theme';
import { currentValue, sumAmounts, sumGrams } from '@/lib/calculations';
import { formatDate } from '@/lib/dates';
import { formatGrams, formatINR, formatRate } from '@/lib/format';
import { methodLabel, useTransactions } from '@/services/payments';
import { useRates } from '@/services/rates';
import { useMyEnrolments } from '@/services/schemes';

export default function PassbookScreen() {
  return (
    <LoginGate title="Payment history">
      <Passbook />
    </LoginGate>
  );
}

function Passbook() {
  const all = useTransactions();
  const enrolments = useMyEnrolments();
  const rates = useRates();
  const [filter, setFilter] = useState<string>('all');

  const list = useMemo(() => (filter === 'all' ? all : all.filter((t) => t.enrolmentId === filter)), [all, filter]);
  const totals = useMemo(() => {
    const grams = sumGrams(list.map((t) => t.grams));
    return { paid: sumAmounts(list.map((t) => t.amount)), grams, value: currentValue(grams, rates.today['22K']) };
  }, [list, rates]);

  const schemeCounts = enrolments.reduce<Record<string, number>>((acc, e) => {
    acc[e.scheme.id] = (acc[e.scheme.id] ?? 0) + 1;
    return acc;
  }, {});

  return (
    <Screen title="Payment history" subtitle="Every payment, with the rate and grams it added.">
      <Card tone="primary">
        <View style={styles.summary}>
          <SummaryItem label="Total paid" value={formatINR(totals.paid)} />
          <SummaryItem label="Gold saved" value={formatGrams(totals.grams)} />
        </View>
        <View style={styles.summaryFoot}>
          <AppText variant="small" color={colors.accentOnPrimary}>
            Current value at today’s 22K rate
          </AppText>
          <AppText variant="numberSmall" color={colors.textOnPrimary}>
            {formatINR(totals.value)}
          </AppText>
        </View>
      </Card>

      {enrolments.length > 0 ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.bleed} contentContainerStyle={styles.chips}>
          <Chip label="All schemes" selected={filter === 'all'} onPress={() => setFilter('all')} />
          {enrolments.map((e) => (
            <Chip
              key={e.enrolment.id}
              label={
                (schemeCounts[e.scheme.id] ?? 0) > 1 ? `${e.scheme.name} · ${e.enrolment.accountNo.slice(-4)}` : e.scheme.name
              }
              selected={filter === e.enrolment.id}
              onPress={() => setFilter(e.enrolment.id)}
            />
          ))}
        </ScrollView>
      ) : null}

      <AppText variant="small" style={styles.count}>
        {list.length} {list.length === 1 ? 'payment' : 'payments'}, newest first
      </AppText>

      {list.length === 0 ? (
        <EmptyState
          icon="book-outline"
          title="No payments yet"
          body="Your instalments will appear here once you pay."
          action="See schemes"
          onAction={() => router.navigate('/schemes')}
        />
      ) : (
        <View style={styles.list}>
          {list.map((t) => (
            <Pressable
              key={t.id}
              accessibilityRole="button"
              accessibilityLabel={`${formatDate(t.paidAt)}, ${t.schemeName}, ${formatINR(t.amount)}, ${formatGrams(t.grams)}. Open receipt.`}
              onPress={() => router.push({ pathname: '/receipt/[id]', params: { id: t.id } })}
              style={({ pressed }) => [styles.row, pressed ? styles.rowPressed : null]}
            >
              <View style={styles.rowTop}>
                <View style={styles.flex}>
                  <AppText variant="bodyStrong">{t.schemeName}</AppText>
                  <AppText variant="small">
                    {formatDate(t.paidAt)} · Instalment {t.instalmentNo} · {methodLabel(t.method)}
                  </AppText>
                </View>
                <AppText variant="numberSmall">{formatINR(t.amount)}</AppText>
              </View>
              <View style={styles.rowBottom}>
                <AppText variant="small">Rate {formatRate(t.rate22k)}</AppText>
                <View style={styles.grams}>
                  <AppText variant="smallStrong" color={colors.success}>
                    +{formatGrams(t.grams)}
                  </AppText>
                  <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
                </View>
              </View>
            </Pressable>
          ))}
        </View>
      )}
    </Screen>
  );
}

function SummaryItem({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.flex}>
      <AppText variant="small" color={colors.accentOnPrimary}>
        {label}
      </AppText>
      <AppText variant="number" color={colors.textOnPrimary}>
        {value}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  summary: { flexDirection: 'row', gap: space.md, flexWrap: 'wrap' },
  summaryFoot: {
    marginTop: space.md,
    paddingTop: space.md,
    borderTopWidth: 1,
    borderTopColor: 'rgba(230,198,142,0.35)',
    gap: 2,
  },
  bleed: { marginHorizontal: -space.xl, marginTop: space.lg },
  chips: { paddingHorizontal: space.xl, gap: space.sm, paddingBottom: 4 },
  count: { marginTop: space.lg, marginBottom: space.sm },
  list: { gap: space.sm },
  row: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    ...hardEdge,
    padding: space.lg,
    gap: space.sm,
  },
  rowPressed: { backgroundColor: colors.primarySoft },
  rowTop: { flexDirection: 'row', alignItems: 'flex-start', gap: space.md },
  rowBottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.md },
  grams: { flexDirection: 'row', alignItems: 'center', gap: 2 },
});
