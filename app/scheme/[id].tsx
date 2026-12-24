import { Ionicons } from '@expo/vector-icons';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import type { ComponentProps } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { showMessage } from '@/components/dialogs';
import { EmptyState } from '@/components/Illustrations';
import { requireLogin } from '@/components/navigation';
import { Note } from '@/components/Misc';
import { Divider, KeyValue, SectionHeader } from '@/components/Rows';
import { Screen } from '@/components/Screen';
import { colors, fonts, space } from '@/config/theme';
import { formatGrams, formatINR, formatRate } from '@/lib/format';
import type { Scheme } from '@/lib/types';
import { openWhatsApp, schemeEnquiryMessage } from '@/services/contact';
import {
  GOLD_BOOKING_ADVANCE_PCT,
  SCHEME_INSTALMENTS,
  SWARNA_MAKING_WAIVER_PCT,
  useScheme,
  useSchemeExample,
  type SchemeExample,
} from '@/services/schemes';

const FEATURE_ICONS: Record<Scheme['features'][number]['icon'], ComponentProps<typeof Ionicons>['name']> = {
  making: 'pricetags-outline',
  buyback: 'repeat-outline',
  hallmark: 'ribbon-outline',
  bonus: 'gift-outline',
  lock: 'lock-closed-outline',
  calendar: 'calendar-outline',
};

export default function SchemeDetails() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const scheme = useScheme(id);
  const example = useSchemeExample(scheme?.id ?? 'swarna-monthly');

  if (!scheme) {
    return (
      <Screen>
        <EmptyState
          icon="alert-circle-outline"
          title="Plan not found"
          body="This plan is no longer available."
          action="See all plans"
          onAction={() => router.navigate('/plans')}
        />
      </Screen>
    );
  }

  const enquire = async () => {
    const ok = await openWhatsApp(schemeEnquiryMessage(scheme.name));
    if (!ok) showMessage('WhatsApp is not available', 'Please call or visit any showroom to enquire about Gold Booking.');
  };
  const join = () => {
    if (requireLogin(`/join/${scheme.id}`)) router.push({ pathname: '/join/[id]', params: { id: scheme.id } });
  };
  const monthly = scheme.kind === 'monthly';
  const action = monthly ? join : enquire;
  const actionLabel = monthly ? 'Join Plan' : 'Enquire';

  return (
    <Screen
      footer={
        <Button
          title={monthly ? 'Join Plan' : 'Enquire on WhatsApp'}
          icon={monthly ? undefined : 'logo-whatsapp'}
          onPress={action}
        />
      }
    >
      <Stack.Screen options={{ headerRight: () => <Button title={actionLabel} small onPress={action} /> }} />

      <AppText variant="display" accessibilityRole="header" style={styles.name}>
        {scheme.name.toUpperCase()}
      </AppText>
      <AppText variant="body" style={styles.summary}>
        The{' '}
        <AppText variant="body" style={styles.bold}>
          {scheme.name}
        </AppText>{' '}
        plan: {scheme.summary.charAt(0).toLowerCase() + scheme.summary.slice(1)}
      </AppText>

      <View style={styles.features}>
        {scheme.features.map((f) => (
          <View key={f.label} style={styles.feature}>
            <Ionicons name={FEATURE_ICONS[f.icon]} size={34} color={colors.text} />
            <AppText variant="label" color={colors.text} align="center">
              {f.label}
            </AppText>
          </View>
        ))}
      </View>

      <View style={styles.facts}>
        <Fact icon="cash-outline" label="Instalment" value={scheme.instalmentLabel} />
        <Fact icon="calendar-outline" label="Duration" value={scheme.durationLabel} />
      </View>

      <SectionHeader title="How it works" />
      <View style={styles.steps}>
        {scheme.howItWorks.map((step, i) => (
          <View key={step} style={styles.step}>
            <View style={styles.stepNo}>
              <AppText variant="smallStrong" color={colors.textOnPrimary}>
                {i + 1}
              </AppText>
            </View>
            <AppText variant="body" style={styles.flex}>
              {step}
            </AppText>
          </View>
        ))}
      </View>

      <SectionHeader title="Example" />
      <ExampleCard example={example} />

      <SectionHeader title="Terms And Conditions" />
      <View style={styles.terms}>
        {scheme.terms.map((t, i) => (
          <View key={t} style={styles.term}>
            <AppText variant="bodyStrong" style={styles.termNo}>
              {i + 1}.
            </AppText>
            <AppText variant="body" style={styles.flex}>
              {t}
            </AppText>
          </View>
        ))}
      </View>
      <SectionHeader title="Benefits" />
      <View style={styles.steps}>
        {scheme.benefits.map((b) => (
          <View key={b} style={styles.step}>
            <Ionicons name="checkmark-circle" size={22} color={colors.success} />
            <AppText variant="body" style={styles.flex}>
              {b}
            </AppText>
          </View>
        ))}
      </View>
      <View style={styles.gapTopLarge}>
        <Note icon="flask-outline" tone="warning">
          Demo terms. Final terms are set by the jeweller.
        </Note>
      </View>
    </Screen>
  );
}

function Fact({ icon, label, value }: { icon: 'cash-outline' | 'calendar-outline'; label: string; value: string }) {
  return (
    <Card style={styles.flex} contentStyle={styles.fact}>
      <Ionicons name={icon} size={22} color={colors.primary} />
      <AppText variant="small">{label}</AppText>
      <AppText variant="bodyStrong">{value}</AppText>
    </Card>
  );
}

function ExampleCard({ example }: { example: SchemeExample }) {
  if (example.kind === 'swarna') {
    return (
      <Card>
        <AppText variant="body" color={colors.textMuted}>
          If you pay {formatINR(example.monthly)} a month for {SCHEME_INSTALMENTS} months, at today’s 22K rate of{' '}
          {formatRate(example.rate22k)}:
        </AppText>
        <View style={styles.gapTop}>
          <KeyValue label="Total you pay" value={formatINR(example.totalPaid)} />
          <KeyValue label="Gold saved (about)" value={formatGrams(example.grams)} />
          <KeyValue label="Value of that gold" value={formatINR(example.goldValue)} />
          <Divider />
          <KeyValue
            label={`Making charge saved (up to ${SWARNA_MAKING_WAIVER_PCT}%)`}
            value={formatINR(example.makingSaved)}
            emphasis
            valueColor={colors.success}
          />
        </View>
        <AppText variant="small" style={styles.gapTop}>
          The real grams depend on the rate on each payment day.
        </AppText>
      </Card>
    );
  }
  if (example.kind === 'bonus') {
    return (
      <Card>
        <AppText variant="body" color={colors.textMuted}>
          If you pay {formatINR(example.monthly)} a month for {SCHEME_INSTALMENTS} months:
        </AppText>
        <View style={styles.gapTop}>
          <KeyValue label="Total you pay" value={formatINR(example.totalPaid)} />
          <KeyValue
            label="Bonus at maturity (50% of one instalment)"
            value={formatINR(example.bonus)}
            valueColor={colors.success}
          />
          <Divider />
          <KeyValue label="Buying value" value={formatINR(example.buyingValue)} emphasis />
        </View>
      </Card>
    );
  }
  return (
    <Card>
      <AppText variant="body" color={colors.textMuted}>
        Book {example.grams} g of 22K gold at today’s {formatRate(example.bookedRate)}:
      </AppText>
      <View style={styles.gapTop}>
        <KeyValue label="Booked value" value={formatINR(example.bookedValue)} />
        <KeyValue label={`Advance (${GOLD_BOOKING_ADVANCE_PCT}%)`} value={formatINR(example.advance)} emphasis />
        <Divider />
        <KeyValue
          label={`If the rate rises to ${formatRate(example.higherRate)}, you pay`}
          value={formatINR(example.payIfHigher)}
          valueColor={colors.success}
        />
        <KeyValue
          label={`If the rate falls to ${formatRate(example.lowerRate)}, you pay`}
          value={formatINR(example.payIfLower)}
          valueColor={colors.success}
        />
      </View>
      <AppText variant="small" style={styles.gapTop}>
        Plus making charges and GST. Your advance is adjusted in the bill.
      </AppText>
    </Card>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  gapTop: { marginTop: space.sm },
  gapTopLarge: { marginTop: space.lg },
  name: { marginTop: space.sm },
  summary: { marginTop: space.lg, lineHeight: 24 },
  bold: { fontFamily: fonts.bold },
  features: { flexDirection: 'row', justifyContent: 'space-around', gap: space.sm, marginTop: space.xxl, marginBottom: space.lg },
  feature: { flex: 1, alignItems: 'center', gap: space.sm, maxWidth: 120 },
  facts: { flexDirection: 'row', gap: space.md, marginTop: space.md },
  fact: { gap: 4 },
  steps: { gap: space.md },
  step: { flexDirection: 'row', gap: space.md, alignItems: 'flex-start' },
  stepNo: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  terms: { gap: space.md },
  term: { flexDirection: 'row', gap: space.sm },
  termNo: { minWidth: 22 },
});
