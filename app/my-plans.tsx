import { Stack, router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Chip } from '@/components/Chip';
import { LoginGate } from '@/components/LoginGate';
import { MyPlanCard } from '@/components/SchemeCards';
import { Screen } from '@/components/Screen';
import { colors, space } from '@/config/theme';
import { todayKey } from '@/lib/dates';
import { PLAN_FILTERS, planStatus, useMyEnrolments, type PlanStatus } from '@/services/schemes';

/** My Plans: the customer's scheme accounts, filtered by status */
export default function MyPlans() {
  const enrolments = useMyEnrolments();
  const today = todayKey();
  const [filter, setFilter] = useState<PlanStatus>('active');
  const shown = enrolments.filter((v) => planStatus(v, today) === filter);
  const label = PLAN_FILTERS.find((f) => f.value === filter)?.label ?? '';

  return (
    <LoginGate title="My Plans">
      <Stack.Screen options={{ headerRight: () => <Button title="Join Plan" small onPress={() => router.push('/plans')} /> }} />
      <Screen
        title="My Plans"
        titleRight={
          <View style={styles.current}>
            <AppText variant="smallStrong">{label}</AppText>
          </View>
        }
        footer={
          <View style={styles.filters}>
            {PLAN_FILTERS.map((f) => (
              <Chip
                key={f.value}
                label={f.label}
                selected={filter === f.value}
                selectedTone="dark"
                onPress={() => setFilter(f.value)}
              />
            ))}
          </View>
        }
      >
        {shown.length === 0 ? (
          <View style={styles.empty}>
            <AppText variant="heading" align="center">
              No {label} Plans
            </AppText>
            {filter === 'active' ? (
              <Button
                title="See our plans"
                variant="secondary"
                compact
                onPress={() => router.push('/plans')}
                style={styles.emptyButton}
              />
            ) : (
              <AppText variant="small" align="center">
                {filter === 'matured'
                  ? 'Plans appear here once all 11 instalments are paid.'
                  : filter === 'lapsed'
                    ? 'A plan lapses after three missed instalments.'
                    : 'Plans appear here after you redeem them at a showroom.'}
              </AppText>
            )}
          </View>
        ) : (
          <View style={styles.list}>
            {shown.map((view) => (
              <MyPlanCard
                key={view.enrolment.id}
                view={view}
                today={today}
                onOpen={() => router.push({ pathname: '/my-scheme/[id]', params: { id: view.enrolment.id } })}
                onPay={
                  view.next ? () => router.push({ pathname: '/pay', params: { enrolmentId: view.enrolment.id } }) : undefined
                }
              />
            ))}
          </View>
        )}
      </Screen>
    </LoginGate>
  );
}

const styles = StyleSheet.create({
  current: { borderBottomWidth: 2, borderBottomColor: colors.ink, paddingBottom: 2 },
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, justifyContent: 'center' },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: space.md, minHeight: 280 },
  emptyButton: { marginTop: space.sm },
  list: { gap: space.lg },
});
