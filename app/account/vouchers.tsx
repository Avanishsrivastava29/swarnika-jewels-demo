import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Card } from '@/components/Card';
import { Segmented } from '@/components/Inputs';
import { LoginGate } from '@/components/LoginGate';
import { Screen } from '@/components/Screen';
import { colors, space } from '@/config/theme';
import { formatDate } from '@/lib/dates';
import type { VoucherStatus } from '@/lib/types';
import { useVouchers, VOUCHER_TABS } from '@/services/vouchers';

const DAY_LABEL: Record<VoucherStatus, string> = { active: 'Valid till', expired: 'Expired on', redeemed: 'Used on' };

export default function Vouchers() {
  const [tab, setTab] = useState<VoucherStatus>('active');
  const vouchers = useVouchers(tab);
  const tabLabel = VOUCHER_TABS.find((t) => t.value === tab)?.label ?? '';

  return (
    <LoginGate title="Vouchers">
      <Screen title="Vouchers">
        <Segmented options={VOUCHER_TABS} value={tab} onChange={setTab} />
        <View style={styles.countRow}>
          <AppText variant="subheading">{tabLabel} Vouchers</AppText>
          <AppText variant="small">
            {vouchers.length} {tab === 'active' ? 'Available' : ''}
          </AppText>
        </View>
        {vouchers.length === 0 ? (
          <AppText variant="body" color={colors.textMuted} align="center" style={styles.empty}>
            No {tabLabel.toLowerCase()} vouchers yet.
          </AppText>
        ) : (
          <View style={styles.list}>
            {vouchers.map((v) => (
              <Card key={v.id} tone={tab === 'active' ? 'surface' : 'soft'} contentStyle={styles.voucher}>
                <View style={[styles.icon, tab !== 'active' ? styles.iconMuted : null]}>
                  <Ionicons name="ticket-outline" size={24} color={tab === 'active' ? colors.textOnPrimary : colors.textMuted} />
                </View>
                <View style={styles.flex}>
                  <AppText variant="subheading" color={tab === 'active' ? colors.text : colors.textMuted}>
                    {v.title}
                  </AppText>
                  <AppText variant="small">{v.detail}</AppText>
                  <View style={styles.meta}>
                    <AppText variant="smallStrong" color={tab === 'active' ? colors.primary : colors.textMuted}>
                      Code {v.code}
                    </AppText>
                    <AppText variant="small">
                      {DAY_LABEL[tab]} {formatDate(v.day)}
                    </AppText>
                  </View>
                </View>
              </Card>
            ))}
          </View>
        )}
        {tab === 'active' && vouchers.length > 0 ? (
          <AppText variant="small" align="center" style={styles.hint}>
            Show the code at the billing counter.
          </AppText>
        ) : null}
      </Screen>
    </LoginGate>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, gap: 2 },
  countRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: space.xl,
    marginBottom: space.lg,
  },
  empty: { marginTop: space.xxl },
  list: { gap: space.md },
  voucher: { flexDirection: 'row', gap: space.md, alignItems: 'flex-start' },
  icon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconMuted: { backgroundColor: colors.border },
  meta: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: space.sm, marginTop: space.sm },
  hint: { marginTop: space.lg },
});
