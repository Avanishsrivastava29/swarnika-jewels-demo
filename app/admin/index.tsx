import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { StatusPill } from '@/components/Badges';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Chip } from '@/components/Chip';
import { ProgressBar } from '@/components/Progress';
import { SectionHeader } from '@/components/Rows';
import { Screen } from '@/components/Screen';
import { colors, hardEdge, radius, space } from '@/config/theme';
import { formatDate, formatTime } from '@/lib/dates';
import { formatINR, formatRate, maskMobile } from '@/lib/format';
import { useAdminCustomers, useAdminSummary, type AdminCustomerRow } from '@/services/admin';
import { useRates } from '@/services/rates';

type Filter = 'all' | 'overdue';

/** What the jeweller's staff would see. Every number is calculated from the same demo data. */
export default function AdminDashboard() {
  const summary = useAdminSummary();
  const customers = useAdminCustomers();
  const rates = useRates();
  const [filter, setFilter] = useState<Filter>('all');
  const shown = filter === 'overdue' ? customers.filter((c) => c.overdue > 0) : customers;

  return (
    <Screen
      title="Jeweller view"
      footer={<Button title="Back to customer app" variant="secondary" icon="arrow-back" onPress={() => router.back()} />}
    >
      <View style={styles.banner}>
        <Ionicons name="storefront-outline" size={22} color={colors.primary} />
        <AppText variant="small" color={colors.text} style={styles.flex}>
          Jeweller preview. This is how showroom staff would see the scheme. Totals are worked out from the demo data.
        </AppText>
      </View>

      <View style={styles.tiles}>
        <Tile label="Customers" value={String(summary.customers)} icon="people-outline" />
        <Tile label="Active schemes" value={String(summary.activeSchemes)} icon="albums-outline" />
        <Tile
          label="Collected this month"
          value={formatINR(summary.collectedThisMonth)}
          hint={`${summary.paymentsThisMonth} payments`}
          icon="wallet-outline"
        />
        <Tile
          label="Overdue instalments"
          value={String(summary.overdueInstalments)}
          hint={`${summary.overdueCustomers} customers`}
          icon="alert-circle-outline"
          danger={summary.overdueInstalments > 0}
        />
      </View>

      <Card accentTop style={styles.section}>
        <View style={styles.rowBetween}>
          <AppText variant="subheading">Today’s gold rate</AppText>
          <AppText variant="small">Updated {formatTime(rates.updatedAt)}</AppText>
        </View>
        <View style={styles.rateRow}>
          {(['24K', '22K', '18K', 'Silver'] as const).map((p) => (
            <View key={p} style={styles.rateCell}>
              <AppText variant="label">{p}</AppText>
              <AppText variant="bodyStrong">{formatRate(rates.today[p])}</AppText>
            </View>
          ))}
        </View>
        <Button
          title="Update today’s rate"
          icon="create-outline"
          onPress={() => router.push('/admin/rates')}
          style={styles.gapTop}
        />
      </Card>

      <Card style={styles.section}>
        <View style={styles.rowStart}>
          <Ionicons name="cash-outline" size={26} color={colors.accent} />
          <View style={styles.flex}>
            <AppText variant="subheading">Cash at the counter</AppText>
            <AppText variant="small">Record an instalment paid in cash. The customer gets a receipt in their passbook.</AppText>
          </View>
        </View>
        <Button
          title="Record cash instalment"
          variant="secondary"
          icon="add-circle-outline"
          onPress={() => router.push('/admin/cash')}
          style={styles.gapTop}
        />
      </Card>

      <View style={styles.section}>
        <SectionHeader title="Customers" />
        <View style={styles.filters}>
          <Chip label={`All (${customers.length})`} selected={filter === 'all'} onPress={() => setFilter('all')} />
          <Chip
            label={`Overdue (${customers.filter((c) => c.overdue > 0).length})`}
            selected={filter === 'overdue'}
            onPress={() => setFilter('overdue')}
            icon="alert-circle-outline"
          />
        </View>
        <View style={styles.list}>
          {shown.map((c) => (
            <CustomerRow key={c.id} row={c} />
          ))}
        </View>
      </View>
    </Screen>
  );
}

function Tile({
  label,
  value,
  hint,
  icon,
  danger = false,
}: {
  label: string;
  value: string;
  hint?: string;
  icon: 'people-outline' | 'albums-outline' | 'wallet-outline' | 'alert-circle-outline';
  danger?: boolean;
}) {
  return (
    <View style={styles.tile}>
      <Ionicons name={icon} size={20} color={danger ? colors.danger : colors.accent} />
      <AppText variant="numberSmall" color={danger ? colors.danger : colors.text} numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </AppText>
      <AppText variant="small" color={colors.text}>
        {label}
      </AppText>
      {hint ? <AppText variant="small">{hint}</AppText> : null}
    </View>
  );
}

function CustomerRow({ row }: { row: AdminCustomerRow }) {
  return (
    <View style={[styles.customer, row.isDemoCustomer ? styles.customerYou : null]}>
      <View style={styles.rowBetween}>
        <View style={styles.flex}>
          <AppText variant="bodyStrong">
            {row.name}
            {row.isDemoCustomer ? ' (this phone)' : ''}
          </AppText>
          <AppText variant="small">
            {row.city} · {maskMobile(row.mobile)}
          </AppText>
        </View>
        {row.isMatured ? (
          <StatusPill label="Matured" tone="success" />
        ) : row.overdue > 0 ? (
          <StatusPill label={row.overdue === 1 ? '1 overdue' : `${row.overdue} overdue`} tone="danger" />
        ) : (
          <StatusPill label="On track" tone="neutral" />
        )}
      </View>
      <AppText variant="small" color={colors.text} style={styles.gapTopSmall}>
        {row.schemeName} · {row.accountLabel} · {formatINR(row.monthlyAmount)}/month
      </AppText>
      <View style={styles.progressRow}>
        <View style={styles.flex}>
          <ProgressBar progress={row.paidCount / row.instalments} color={row.overdue > 0 ? colors.danger : colors.accent} />
        </View>
        <AppText variant="smallStrong">
          {row.paidCount}/{row.instalments}
        </AppText>
      </View>
      {row.nextDueDay ? (
        <AppText variant="small" color={row.overdue > 0 ? colors.danger : colors.textMuted}>
          {row.overdue > 0 ? 'Was due' : 'Next due'} {formatDate(row.nextDueDay)}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  banner: {
    flexDirection: 'row',
    gap: space.sm,
    alignItems: 'flex-start',
    padding: space.md,
    borderRadius: radius.md,
    backgroundColor: colors.accentSoft,
    marginBottom: space.lg,
  },
  tiles: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  tile: {
    flexBasis: '47%',
    flexGrow: 1,
    gap: 2,
    padding: space.md,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    ...hardEdge,
  },
  section: { marginTop: space.lg },
  rowBetween: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: space.sm,
  },
  rowStart: { flexDirection: 'row', alignItems: 'flex-start', gap: space.md },
  rateRow: { flexDirection: 'row', flexWrap: 'wrap', marginTop: space.md, rowGap: space.sm },
  rateCell: { flexBasis: '50%' },
  gapTop: { marginTop: space.lg },
  gapTopSmall: { marginTop: space.xs },
  filters: { flexDirection: 'row', gap: space.sm, flexWrap: 'wrap', marginBottom: space.md },
  list: { gap: space.sm },
  customer: {
    padding: space.md,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    ...hardEdge,
    gap: 2,
  },
  customerYou: { borderColor: colors.accent },
  progressRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm, marginTop: space.sm },
});
