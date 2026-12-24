import { Ionicons } from '@expo/vector-icons';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Chip } from '@/components/Chip';
import { EmptyState } from '@/components/Illustrations';
import { Checkbox, TextField } from '@/components/Inputs';
import { Note } from '@/components/Misc';
import { Divider, KeyValue } from '@/components/Rows';
import { Screen } from '@/components/Screen';
import { colors, radius, space } from '@/config/theme';
import { formatDate } from '@/lib/dates';
import { formatGrams, formatINR, formatRate } from '@/lib/format';
import type { Nominee, Scheme } from '@/lib/types';
import { usePaymentQuote } from '@/services/payments';
import { NOMINEE_RELATIONS, nomineeError, ProfileError, recheckKyc, useProfile, verifyKyc } from '@/services/profile';
import { instalmentAmountError, SCHEME_INSTALMENTS, useScheme } from '@/services/schemes';

const STEPS = ['Amount', 'Nominee', 'KYC', 'Terms', 'Pay'] as const;

export default function JoinScheme() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const scheme = useScheme(id);
  if (!scheme || scheme.kind !== 'monthly') {
    return (
      <Screen>
        <EmptyState icon="alert-circle-outline" title="You can’t join this scheme in the app" body="Please enquire at a showroom." action="See schemes" onAction={() => router.navigate('/schemes')} />
      </Screen>
    );
  }
  return <JoinFlow scheme={scheme} />;
}

function JoinFlow({ scheme }: { scheme: Scheme }) {
  const profile = useProfile();
  const [step, setStep] = useState(0);
  const suggested = Math.min(Math.max(5000, scheme.minInstalment), scheme.maxInstalment);
  const [amountText, setAmountText] = useState(String(suggested));
  const amount = Number(amountText) || 0;
  const amountError = instalmentAmountError(scheme, amount);
  const [nominee, setNominee] = useState<Nominee>(profile.nominee);
  const [nomineeTouched, setNomineeTouched] = useState(false);
  const [kycState, setKycState] = useState<'idle' | 'checking' | 'done'>('idle');
  const [accepted, setAccepted] = useState(false);
  const quote = usePaymentQuote(amount);

  const kycVerified = profile.kyc.status === 'verified';

  // Simulated KYC check when the KYC step opens
  useEffect(() => {
    if (step !== 2 || !kycVerified || kycState !== 'idle') return;
    setKycState('checking');
    recheckKyc().then(() => setKycState('done'));
  }, [step, kycVerified, kycState]);

  const canContinue = [
    amountError === null,
    nomineeError(nominee) === null,
    kycVerified && kycState === 'done',
    accepted,
    true,
  ][step];

  const next = () => {
    if (step === 1 && nomineeError(nominee)) {
      setNomineeTouched(true);
      return;
    }
    if (step < STEPS.length - 1) {
      setStep(step + 1);
      return;
    }
    router.push({
      pathname: '/pay',
      params: {
        mode: 'join',
        schemeId: scheme.id,
        amount: String(amount),
        nomineeName: nominee.name.trim(),
        nomineeRelation: nominee.relation,
      },
    });
  };

  const footer = (
    <View style={styles.footerRow}>
      {step > 0 ? <Button title="Back" variant="secondary" onPress={() => setStep(step - 1)} style={styles.back} /> : null}
      <Button
        title={step === STEPS.length - 1 ? `Pay ${formatINR(amount)}` : 'Continue'}
        onPress={next}
        disabled={!canContinue}
        style={styles.flex}
      />
    </View>
  );

  return (
    <Screen footer={footer}>
      <Stack.Screen options={{ title: `Join ${scheme.name}` }} />
      <Stepper step={step} />

      {step === 0 ? (
        <View style={styles.section}>
          <AppText variant="heading">How much each month?</AppText>
          <AppText variant="body" color={colors.textMuted}>
            Choose between {formatINR(scheme.minInstalment)} and {formatINR(scheme.maxInstalment)}. You pay the same amount every month for {SCHEME_INSTALMENTS} months.
          </AppText>
          <View style={styles.amountRow}>
            <StepButton icon="remove" label="Decrease amount" onPress={() => setAmountText(String(Math.max(scheme.minInstalment, amount - scheme.step)))} />
            <View style={styles.flex}>
              <TextField
                label="Monthly amount"
                prefix="₹"
                value={amountText}
                onChangeText={(t) => setAmountText(t.replace(/\D/g, '').slice(0, 6))}
                keyboardType="number-pad"
                error={amountText ? amountError : 'Enter an amount.'}
              />
            </View>
            <StepButton icon="add" label="Increase amount" onPress={() => setAmountText(String(Math.min(scheme.maxInstalment, amount + scheme.step)))} />
          </View>
          <View style={styles.chips}>
            {[2000, 5000, 10000, 25000]
              .filter((v) => v >= scheme.minInstalment && v <= scheme.maxInstalment)
              .map((v) => (
                <Chip key={v} label={formatINR(v)} selected={amount === v} onPress={() => setAmountText(String(v))} />
              ))}
          </View>
          {amountError === null ? (
            <Card tone="soft">
              <KeyValue label="First instalment buys about" value={formatGrams(quote.grams)} />
              <KeyValue label="At today’s 22K rate" value={formatRate(quote.rate22k)} />
              <KeyValue label={`Total over ${SCHEME_INSTALMENTS} months`} value={formatINR(amount * SCHEME_INSTALMENTS)} />
            </Card>
          ) : null}
        </View>
      ) : null}

      {step === 1 ? (
        <View style={styles.section}>
          <AppText variant="heading">Who is your nominee?</AppText>
          <AppText variant="body" color={colors.textMuted}>
            Your nominee can claim your saved gold if something happens to you.
          </AppText>
          <TextField
            label="Nominee’s full name"
            value={nominee.name}
            onChangeText={(name) => setNominee({ ...nominee, name })}
            autoCapitalize="words"
            placeholder="e.g. Rahul Sharma"
            error={nomineeTouched ? nomineeError(nominee) : null}
          />
          <AppText variant="smallStrong">Relationship</AppText>
          <View style={styles.chips}>
            {NOMINEE_RELATIONS.map((r) => (
              <Chip key={r} label={r} selected={nominee.relation === r} onPress={() => setNominee({ ...nominee, relation: r })} />
            ))}
          </View>
        </View>
      ) : null}

      {step === 2 ? <KycStep verified={kycVerified} state={kycState} /> : null}

      {step === 3 ? (
        <View style={styles.section}>
          <AppText variant="heading">Scheme terms</AppText>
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
          <Checkbox checked={accepted} onChange={setAccepted} label="I have read and accept the scheme terms." />
        </View>
      ) : null}

      {step === 4 ? (
        <View style={styles.section}>
          <AppText variant="heading">Pay your first instalment</AppText>
          <Card>
            <KeyValue label="Scheme" value={scheme.name} />
            <KeyValue label="Monthly amount" value={formatINR(amount)} />
            <KeyValue label="Instalments" value={`${SCHEME_INSTALMENTS}, starting today`} />
            <KeyValue label="Nominee" value={`${nominee.name.trim()} (${nominee.relation})`} />
            <Divider />
            <KeyValue label="Today’s 22K rate" value={formatRate(quote.rate22k)} />
            <KeyValue label="Gold added now" value={formatGrams(quote.grams)} emphasis />
          </Card>
          <Note>Your next instalments will be due on the same date each month. You can see them in My scheme.</Note>
        </View>
      ) : null}
    </Screen>
  );
}

function KycStep({ verified, state }: { verified: boolean; state: 'idle' | 'checking' | 'done' }) {
  const profile = useProfile();
  const [pan, setPan] = useState('');
  const [aadhaar, setAadhaar] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (!verified) {
    const submit = async () => {
      setError(null);
      setBusy(true);
      try {
        await verifyKyc({ pan, aadhaarLast4: aadhaar });
      } catch (e) {
        setError(e instanceof ProfileError ? e.message : 'Could not verify. Please try again.');
      } finally {
        setBusy(false);
      }
    };
    return (
      <View style={styles.section}>
        <AppText variant="heading">Verify your KYC</AppText>
        <AppText variant="body" color={colors.textMuted}>
          We need your PAN to open a savings account. This check is simulated in the demo.
        </AppText>
        <TextField label="PAN" value={pan} onChangeText={(t) => setPan(t.toUpperCase().slice(0, 10))} autoCapitalize="characters" placeholder="ABCDE1234F" />
        <TextField
          label="Last 4 digits of Aadhaar"
          value={aadhaar}
          onChangeText={(t) => setAadhaar(t.replace(/\D/g, '').slice(0, 4))}
          keyboardType="number-pad"
          placeholder="1234"
          error={error}
        />
        <Button title="Verify KYC" onPress={submit} loading={busy} variant="secondary" />
      </View>
    );
  }

  return (
    <View style={styles.section}>
      <AppText variant="heading">KYC check</AppText>
      {state !== 'done' ? (
        <Card style={styles.kycChecking}>
          <ActivityIndicator color={colors.primary} size="large" />
          <AppText variant="body" align="center">
            Checking your KYC details…
          </AppText>
        </Card>
      ) : (
        <Card>
          <View style={styles.kycHead}>
            <Ionicons name="shield-checkmark" size={32} color={colors.success} />
            <View style={styles.flex}>
              <AppText variant="subheading" color={colors.success}>
                KYC verified
              </AppText>
              <AppText variant="small">No documents needed</AppText>
            </View>
          </View>
          <View style={styles.gapTop}>
            <KeyValue label="Name" value={profile.name} />
            <KeyValue label="PAN" value={profile.kyc.panMasked} />
            <KeyValue label="Aadhaar" value={`XXXX XXXX ${profile.kyc.aadhaarLast4}`} />
            {profile.kyc.verifiedOn ? <KeyValue label="Verified on" value={formatDate(profile.kyc.verifiedOn)} /> : null}
          </View>
        </Card>
      )}
      <Note icon="flask-outline" tone="warning">
        Demo: the KYC check is simulated.
      </Note>
    </View>
  );
}

function Stepper({ step }: { step: number }) {
  return (
    <View style={styles.stepper} accessibilityLabel={`Step ${step + 1} of ${STEPS.length}: ${STEPS[step]}`}>
      <View style={styles.bars}>
        {STEPS.map((s, i) => (
          <View key={s} style={[styles.bar, i <= step ? styles.barOn : null]} />
        ))}
      </View>
      <AppText variant="smallStrong" color={colors.primary}>
        Step {step + 1} of {STEPS.length} · {STEPS[step]}
      </AppText>
    </View>
  );
}

function StepButton({ icon, label, onPress }: { icon: 'add' | 'remove'; label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={({ pressed }) => [styles.stepButton, pressed ? styles.stepPressed : null]}>
      <Ionicons name={icon} size={24} color={colors.primary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  gapTop: { marginTop: space.sm },
  footerRow: { flexDirection: 'row', gap: space.sm },
  back: { minWidth: 96 },
  section: { gap: space.lg },
  stepper: { gap: space.sm, marginBottom: space.xl },
  bars: { flexDirection: 'row', gap: 6 },
  bar: { flex: 1, height: 6, borderRadius: radius.pill, backgroundColor: colors.border },
  barOn: { backgroundColor: colors.accent },
  amountRow: { flexDirection: 'row', alignItems: 'flex-start', gap: space.sm },
  stepButton: {
    width: 52,
    height: 56,
    marginTop: 27,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepPressed: { backgroundColor: colors.primarySoft },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  term: { flexDirection: 'row', gap: space.sm, paddingVertical: 4 },
  kycChecking: { alignItems: 'center', gap: space.md, paddingVertical: space.xxl },
  kycHead: { flexDirection: 'row', alignItems: 'center', gap: space.md },
});
