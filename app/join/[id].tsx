import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Chip } from '@/components/Chip';
import { IdentificationList } from '@/components/Identification';
import { EmptyState } from '@/components/Illustrations';
import { Checkbox, FieldLabel, SelectField, TextField } from '@/components/Inputs';
import { LoginGate } from '@/components/LoginGate';
import { KeyValue } from '@/components/Rows';
import { Screen } from '@/components/Screen';
import { colors, space } from '@/config/theme';
import { formatGrams, formatINR, formatRate } from '@/lib/format';
import type { Gender, Nominee, Scheme } from '@/lib/types';
import { formatDobInput } from '@/lib/validation';
import { GENDERS } from '@/services/auth';
import { usePaymentQuote } from '@/services/payments';
import {
  hasIdentityDocument,
  NOMINEE_RELATIONS,
  nomineeError,
  ProfileError,
  updatePersonalDetails,
  useProfile,
} from '@/services/profile';
import { instalmentAmountError, SCHEME_INSTALMENTS, useScheme } from '@/services/schemes';
import { useNearestStore, useStoreLocations } from '@/services/visits';

const STEP_TITLES = ['Complete Your Profile', 'Identification', 'Plan details'] as const;

/** Join a plan: profile, identification, plan details, then payment. Needs login. */
export default function JoinScheme() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const scheme = useScheme(id);
  if (!scheme || scheme.kind !== 'monthly') {
    return (
      <Screen>
        <EmptyState
          icon="alert-circle-outline"
          title="This plan can’t be joined in the app"
          body="Please enquire at a showroom."
          action="See our plans"
          onAction={() => router.navigate('/plans')}
        />
      </Screen>
    );
  }
  return (
    <LoginGate title={`Join ${scheme.name}`} body="Log in with your mobile number to join this plan.">
      <JoinFlow scheme={scheme} />
    </LoginGate>
  );
}

/** Quick amounts offered for a plan, within its limits */
function presetAmounts(scheme: Scheme): number[] {
  return [1000, 2000, 5000, 10000, 25000].filter((a) => a >= scheme.minInstalment && a <= scheme.maxInstalment).slice(0, 3);
}

function JoinFlow({ scheme }: { scheme: Scheme }) {
  const profile = useProfile();
  const stores = useStoreLocations();
  const nearest = useNearestStore();
  const [step, setStep] = useState(0);

  // Step 1: profile
  const [name, setName] = useState(profile.name);
  const [dob, setDob] = useState(profile.dob);
  const [gender, setGender] = useState<Gender>(profile.gender);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Step 3: plan details
  const presets = presetAmounts(scheme);
  const [amountChoice, setAmountChoice] = useState<number | 'other'>(presets.includes(5000) ? 5000 : (presets[0] ?? 'other'));
  const [otherText, setOtherText] = useState('');
  const amount = amountChoice === 'other' ? Number(otherText) || 0 : amountChoice;
  const amountError = instalmentAmountError(scheme, amount);
  const [storeId, setStoreId] = useState(nearest.id);
  const [choosingStore, setChoosingStore] = useState(false);
  const [nominee, setNominee] = useState<Nominee>(profile.nominee);
  const [referral, setReferral] = useState('');
  const [accepted, setAccepted] = useState(false);
  const quote = usePaymentQuote(amount);
  const store = stores.find((s) => s.id === storeId);

  const hasDocument = hasIdentityDocument(profile);
  const planReady = amountError === null && !!store && nomineeError(nominee) === null && accepted;

  const next = async () => {
    if (step === 0) {
      setProfileError(null);
      setSaving(true);
      try {
        await updatePersonalDetails({ name, dob, gender, email: profile.email });
        setStep(1);
      } catch (e) {
        setProfileError(e instanceof ProfileError ? e.message : 'Could not save. Please try again.');
      } finally {
        setSaving(false);
      }
      return;
    }
    if (step === 1) {
      setStep(2);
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
        storeId,
        referralCode: referral,
      },
    });
  };

  const footer = (
    <View style={styles.footerRow}>
      {step > 0 ? <Button title="Back" variant="secondary" onPress={() => setStep(step - 1)} style={styles.back} /> : null}
      <Button
        title={step === 2 ? 'Continue' : 'Next'}
        onPress={next}
        loading={saving}
        disabled={step === 1 ? !hasDocument : step === 2 ? !planReady : false}
        style={styles.flex}
      />
    </View>
  );

  return (
    <Screen footer={footer}>
      <View style={styles.progress}>
        {STEP_TITLES.map((t, i) => (
          <View key={t} style={[styles.bar, i <= step ? styles.barOn : null]} />
        ))}
      </View>
      <AppText variant="label" color={colors.primary}>
        Step {step + 1} of {STEP_TITLES.length} · Join {scheme.name}
      </AppText>

      {step === 0 ? (
        <View style={styles.section}>
          <AppText variant="title" accessibilityRole="header">
            {'Complete\nYour Profile'}
          </AppText>
          <TextField label="Customer Name" required value={name} onChangeText={setName} autoCapitalize="words" />
          <TextField
            label="DOB"
            required
            value={dob}
            onChangeText={(t) => setDob(formatDobInput(t))}
            keyboardType="number-pad"
            placeholder="YYYY-MM-DD"
          />
          <View style={styles.group}>
            <FieldLabel label="Gender" />
            <View style={styles.chips}>
              {GENDERS.map((g) => (
                <Chip key={g} label={g} selected={gender === g} onPress={() => setGender(g)} />
              ))}
            </View>
          </View>
          {profileError ? (
            <AppText variant="smallStrong" color={colors.danger}>
              {profileError}
            </AppText>
          ) : null}
        </View>
      ) : null}

      {step === 1 ? (
        <View style={styles.section}>
          <AppText variant="title" accessibilityRole="header">
            Identification
          </AppText>
          <AppText variant="small">
            Please add <AppText variant="smallStrong">at least one</AppText> identification document to continue.
          </AppText>
          <IdentificationList />
        </View>
      ) : null}

      {step === 2 ? (
        <View style={styles.section}>
          <AppText variant="display" accessibilityRole="header" style={styles.planName}>
            {scheme.name.toUpperCase()}
          </AppText>

          <View style={styles.group}>
            <FieldLabel label="Preferred instalment amount" required />
            <View style={styles.chips}>
              {presets.map((a) => (
                <Chip key={a} label={formatINR(a)} selected={amountChoice === a} onPress={() => setAmountChoice(a)} />
              ))}
              <Chip label="Other" selected={amountChoice === 'other'} onPress={() => setAmountChoice('other')} />
            </View>
            {amountChoice === 'other' ? (
              <TextField
                label="Monthly amount"
                prefix="₹"
                value={otherText}
                onChangeText={(t) => setOtherText(t.replace(/\D/g, '').slice(0, 6))}
                keyboardType="number-pad"
                placeholder={String(scheme.minInstalment)}
                error={otherText ? amountError : null}
                hint={`Between ${formatINR(scheme.minInstalment)} and ${formatINR(scheme.maxInstalment)}, in steps of ${formatINR(scheme.step)}.`}
              />
            ) : null}
          </View>

          <View style={styles.group}>
            <SelectField
              label="Preferred store"
              required
              value={store ? `${store.name}, ${store.city}` : ''}
              placeholder="Choose a showroom"
              onPress={() => setChoosingStore((c) => !c)}
            />
            {choosingStore ? (
              <View style={styles.chips}>
                {stores.map((s) => (
                  <Chip
                    key={s.id}
                    label={`${s.city} · ${s.name}`}
                    selected={s.id === storeId}
                    onPress={() => {
                      setStoreId(s.id);
                      setChoosingStore(false);
                    }}
                  />
                ))}
              </View>
            ) : null}
          </View>

          <TextField
            label="Nominee"
            required
            value={nominee.name}
            onChangeText={(t) => setNominee({ ...nominee, name: t })}
            autoCapitalize="words"
            placeholder="Nominee’s full name"
            hint="The person who can claim this plan’s gold if something happens to you."
          />
          <View style={styles.chips}>
            {NOMINEE_RELATIONS.map((r) => (
              <Chip key={r} label={r} selected={nominee.relation === r} onPress={() => setNominee({ ...nominee, relation: r })} />
            ))}
          </View>

          <TextField
            label="Referral or company code (if any)"
            value={referral}
            onChangeText={(t) => setReferral(t.toUpperCase().slice(0, 12))}
            autoCapitalize="characters"
          />

          {amountError === null ? (
            <Card tone="soft" flat>
              <KeyValue label="First instalment" value={formatINR(amount)} />
              <KeyValue label="Today’s 22K rate" value={formatRate(quote.rate22k)} />
              <KeyValue label="Gold added now" value={formatGrams(quote.grams)} emphasis valueColor={colors.primary} />
              <KeyValue label={`Total over ${SCHEME_INSTALMENTS} months`} value={formatINR(amount * SCHEME_INSTALMENTS)} />
            </Card>
          ) : null}

          <Checkbox
            checked={accepted}
            onChange={setAccepted}
            label="I agree to the"
            link={{
              text: 'Terms and Conditions',
              onPress: () => router.push({ pathname: '/scheme/[id]', params: { id: scheme.id } }),
            }}
          />
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  progress: { flexDirection: 'row', gap: 6, marginBottom: space.sm },
  bar: { flex: 1, height: 4, borderRadius: 2, backgroundColor: colors.border },
  barOn: { backgroundColor: colors.primary },
  section: { gap: space.xl, marginTop: space.lg },
  planName: { marginBottom: -space.sm },
  group: { gap: space.md },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  footerRow: { flexDirection: 'row', gap: space.md },
  back: { minWidth: 100 },
});
