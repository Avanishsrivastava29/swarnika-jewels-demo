import { Ionicons } from '@expo/vector-icons';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { showMessage } from '@/components/dialogs';
import { EmptyState } from '@/components/Illustrations';
import { Note } from '@/components/Misc';
import { Divider, KeyValue, SectionHeader } from '@/components/Rows';
import { Screen } from '@/components/Screen';
import { colors, radius, space } from '@/config/theme';
import { formatGrams, formatINR, formatRate } from '@/lib/format';
import { openWhatsApp, schemeEnquiryMessage } from '@/services/contact';
import {
  GOLD_BOOKING_ADVANCE_PCT,
  SCHEME_INSTALMENTS,
  SWARNA_MAKING_WAIVER_PCT,
  useScheme,
  useSchemeExample,
  type SchemeExample,
} from '@/services/schemes';

export default function SchemeDetails() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const scheme = useScheme(id);
  const example = useSchemeExample(scheme?.id ?? 'swarna-monthly');

  if (!scheme) {
    return (
      <Screen>
        <EmptyState icon="alert-circle-outline" title="Scheme not found" body="This scheme is no longer available." action="See all schemes" onAction={() => router.navigate('/schemes')} />
      </Screen>
    );
  }

  const enquire = async () => {
    const ok = await openWhatsApp(schemeEnquiryMessage(scheme.name));
    if (!ok) showMessage('WhatsApp is not available', 'Please call or visit any showroom to enquire about Gold Booking.');
  };

  const footer =
    scheme.kind === 'monthly' ? (
      <Button title="Join this scheme" onPress={() => router.push({ pathname: '/join/[id]', params: { id: scheme.id } })} />
    ) : (
      <Button title="Enquire on WhatsApp" icon="logo-whatsapp" onPress={enquire} />
    );

  return (
    <Screen footer={footer}>
      <Stack.Screen options={{ title: scheme.name }} />

      <Card tone="soft">
        <AppText variant="label" color={colors.primary}>
          Main benefit
        </AppText>
        <AppText variant="heading" style={styles.gapTop}>
          {scheme.benefit}
        </AppText>
        <AppText variant="body" color={colors.textMuted} style={styles.gapTop}>
          {scheme.summary}
        </AppText>
      </Card>

      <View style={styles.facts}>
        <Fact icon="cash-outline" label="Instalment" value={scheme.instalmentLabel} />
        <Fact icon="calendar-outline" label="Duration" value={scheme.durationLabel} />
      </View>

      <SectionHeader title="How it works" />
      <View style={styles.steps}>
        {scheme.howItWorks.map((step, i) => (
          <View key={step} style={styles.step}>
            <View style={styles.stepNo}>
              <AppText variant="bodyStrong" color={colors.primary}>
                {i + 1}
              </AppText>
            </View>
            <AppText variant="body" style={styles.flex}>
              {step}
            </AppText>
          </View>
        ))}
      </View>

      <SectionHeader title="Benefits" />
      <View style={styles.steps}>
        {scheme.benefits.map((b) => (
          <View key={b} style={styles.step}>
            <Ionicons name="checkmark-circle" size={24} color={colors.success} />
            <AppText variant="body" style={styles.flex}>
              {b}
            </AppText>
          </View>
        ))}
      </View>

      <SectionHeader title="Example" />
      <ExampleCard example={example} />

      <SectionHeader title="Terms" />
      <Card>
        {scheme.terms.map((t) => (
          <View key={t} style={styles.term}>
            <AppText variant="body" color={colors.accent}>
              •
            </AppText>
            <AppText variant="body" style={styles.flex}>
              {t}
            </AppText>
          </View>
        ))}
      </Card>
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
    <View style={styles.fact}>
      <Ionicons name={icon} size={22} color={colors.accent} />
      <AppText variant="small">{label}</AppText>
      <AppText variant="bodyStrong">{value}</AppText>
    </View>
  );
}

function ExampleCard({ example }: { example: SchemeExample }) {
  if (example.kind === 'swarna') {
    return (
      <Card>
        <AppText variant="body" color={colors.textMuted}>
          If you pay {formatINR(example.monthly)} a month for {SCHEME_INSTALMENTS} months, at today’s 22K rate of {formatRate(example.rate22k)}:
        </AppText>
        <View style={styles.gapTop}>
          <KeyValue label="Total you pay" value={formatINR(example.totalPaid)} />
          <KeyValue label="Gold saved (about)" value={formatGrams(example.grams)} />
          <KeyValue label="Value of that gold" value={formatINR(example.goldValue)} />
          <Divider />
          <KeyValue label={`Making charge saved (up to ${SWARNA_MAKING_WAIVER_PCT}%)`} value={formatINR(example.makingSaved)} emphasis valueColor={colors.success} />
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
          <KeyValue label="Bonus at maturity (50% of one instalment)" value={formatINR(example.bonus)} valueColor={colors.success} />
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
        <KeyValue label={`If the rate rises to ${formatRate(example.higherRate)}, you pay`} value={formatINR(example.payIfHigher)} valueColor={colors.success} />
        <KeyValue label={`If the rate falls to ${formatRate(example.lowerRate)}, you pay`} value={formatINR(example.payIfLower)} valueColor={colors.success} />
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
  facts: { flexDirection: 'row', gap: space.md, marginTop: space.md },
  fact: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: space.lg,
    gap: 4,
  },
  steps: { gap: space.md },
  step: { flexDirection: 'row', gap: space.md, alignItems: 'flex-start' },
  stepNo: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  term: { flexDirection: 'row', gap: space.sm, paddingVertical: 4 },
});
