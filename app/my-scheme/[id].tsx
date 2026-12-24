import { Ionicons } from '@expo/vector-icons';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { StatusPill, type PillTone } from '@/components/Badges';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { EmptyState } from '@/components/Illustrations';
import { Note } from '@/components/Misc';
import { ProgressRing } from '@/components/Progress';
import { Divider, KeyValue, SectionHeader } from '@/components/Rows';
import { LoginGate } from '@/components/LoginGate';
import { Screen } from '@/components/Screen';
import { colors, hardEdge, radius, space } from '@/config/theme';
import { bonusExample } from '@/lib/calculations';
import { formatDate, formatDayMonth, relativeDay, todayKey } from '@/lib/dates';
import { formatGrams, formatINR, formatRate } from '@/lib/format';
import type { InstalmentRow, InstalmentStatus } from '@/lib/types';
import { useRates } from '@/services/rates';
import { useEnrolment } from '@/services/schemes';

const STATUS: Record<InstalmentStatus, { label: string; tone: PillTone }> = {
  paid: { label: 'Paid', tone: 'success' },
  due: { label: 'Due', tone: 'warning' },
  upcoming: { label: 'Upcoming', tone: 'neutral' },
};

export default function MySchemeScreen() {
  return (
    <LoginGate title="My plan">
      <MyScheme />
    </LoginGate>
  );
}

function MyScheme() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const view = useEnrolment(id);
  const rates = useRates();
  const today = todayKey();

  if (!view) {
    return (
      <Screen>
        <EmptyState
          icon="wallet-outline"
          title="Scheme not found"
          body="This scheme account is not available."
          action="See schemes"
          onAction={() => router.navigate('/schemes')}
        />
      </Screen>
    );
  }

  const { totals, next, schedule, scheme, enrolment, instalments } = view;
  const pay = () => router.push({ pathname: '/pay', params: { enrolmentId: enrolment.id } });

  return (
    <Screen
      title={scheme.name}
      subtitle={`Account ${enrolment.accountNo}`}
      footer={next ? <Button title={`Pay ${formatINR(next.amount)} now`} onPress={pay} /> : undefined}
    >
      <Card accentTop>
        <View style={styles.top}>
          <ProgressRing progress={totals.paidCount / instalments} size={116} strokeWidth={11} color={colors.primary}>
            <AppText variant="number" maxFontSizeMultiplier={1.1}>
              {totals.paidCount}
            </AppText>
            <AppText variant="label" maxFontSizeMultiplier={1.1}>
              of {instalments} paid
            </AppText>
          </ProgressRing>
          <View style={styles.topText}>
            <AppText variant="small">Gold saved</AppText>
            <AppText variant="number" color={colors.primary} numberOfLines={1} adjustsFontSizeToFit>
              {formatGrams(totals.totalGrams)}
            </AppText>
            <AppText variant="small" style={styles.topGap}>
              Total paid
            </AppText>
            <AppText variant="numberSmall">{formatINR(totals.totalPaid)}</AppText>
          </View>
        </View>

        <View style={styles.grid}>
          <Tile label="Monthly" value={formatINR(enrolment.monthlyAmount)} />
          <Tile label="Status" value={view.isMatured ? 'Matured' : 'Active'} />
          <Tile label="Average rate" value={formatRate(totals.averageRate)} />
          <Tile label="Matures on" value={formatDate(view.maturityDay)} />
        </View>

        <Divider />
        <View style={styles.valueRow}>
          <KeyValue
            label="Current value"
            hint={`At today’s 22K rate of ${formatRate(rates.today['22K'])}`}
            value={formatINR(totals.currentValue)}
            emphasis
          />
          {scheme.id === 'bonus-plus' ? (
            <KeyValue
              label="Bonus at maturity"
              value={formatINR(bonusExample(enrolment.monthlyAmount, instalments).bonus)}
              valueColor={colors.success}
            />
          ) : null}
        </View>
      </Card>

      {next ? (
        <Card tone="soft" style={styles.gapTop}>
          <View style={styles.nextRow}>
            <Ionicons name="calendar-outline" size={24} color={colors.primary} />
            <View style={styles.flex}>
              <AppText variant="bodyStrong">
                Instalment {next.no} · {formatINR(next.amount)}
              </AppText>
              <AppText variant="small">
                Due {formatDate(next.dueDay)} ({relativeDay(next.dueDay, today)})
              </AppText>
            </View>
          </View>
        </Card>
      ) : (
        <View style={styles.gapTop}>
          <Note tone="success" icon="shield-checkmark-outline">
            All {instalments} instalments are paid. Visit any showroom after {formatDate(view.maturityDay)} to buy your jewellery.
          </Note>
        </View>
      )}

      <SectionHeader title="Instalments" />
      <View style={styles.list}>
        {schedule.map((row) => (
          <InstalmentItem key={row.no} row={row} />
        ))}
      </View>

      <SectionHeader title="Nominee" />
      <Card>
        <AppText variant="bodyStrong">{enrolment.nominee.name}</AppText>
        <AppText variant="small">{enrolment.nominee.relation}</AppText>
      </Card>
    </Screen>
  );
}

function Tile({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.tile}>
      <AppText variant="small">{label}</AppText>
      <AppText variant="bodyStrong">{value}</AppText>
    </View>
  );
}

function InstalmentItem({ row }: { row: InstalmentRow }) {
  const status = STATUS[row.status];
  const t = row.transaction;
  const content = (
    <>
      <View style={[styles.no, row.status === 'paid' ? styles.noPaid : row.status === 'due' ? styles.noDue : null]}>
        {row.status === 'paid' ? (
          <Ionicons name="checkmark" size={18} color={colors.textOnPrimary} />
        ) : (
          <AppText variant="smallStrong" color={row.status === 'due' ? colors.warning : colors.textMuted}>
            {row.no}
          </AppText>
        )}
      </View>
      <View style={styles.flex}>
        <AppText variant="bodyStrong">Instalment {row.no}</AppText>
        {t ? (
          <AppText variant="small">
            Paid {formatDayMonth(t.paidAt)} · {formatRate(t.rate22k)} · +{formatGrams(t.grams)}
          </AppText>
        ) : (
          <AppText variant="small">
            {formatINR(row.amount)} · due {formatDate(row.dueDay)}
          </AppText>
        )}
      </View>
      <StatusPill label={status.label} tone={status.tone} />
    </>
  );
  if (!t) return <View style={[styles.item, row.status === 'due' ? styles.itemDue : null]}>{content}</View>;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Instalment ${row.no}, paid. Open receipt.`}
      onPress={() => router.push({ pathname: '/receipt/[id]', params: { id: t.id } })}
      style={({ pressed }) => [styles.item, pressed ? styles.itemPressed : null]}
    >
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  gapTop: { marginTop: space.md },
  top: { flexDirection: 'row', alignItems: 'center', gap: space.xl },
  topText: { flex: 1 },
  topGap: { marginTop: space.sm },
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginVertical: space.lg, rowGap: space.md },
  tile: { width: '50%', gap: 2, paddingRight: space.sm },
  valueRow: { paddingTop: space.sm },
  nextRow: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  list: { gap: space.sm },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    padding: space.md,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    ...hardEdge,
    minHeight: 64,
  },
  itemDue: { borderColor: colors.warning, backgroundColor: colors.warningSoft },
  itemPressed: { backgroundColor: colors.primarySoft },
  no: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1.5,
    borderColor: '#BDB7B8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  noPaid: { backgroundColor: colors.success, borderColor: colors.success },
  noDue: { borderColor: colors.warning },
});
