import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { TextField } from '@/components/Inputs';
import { Note } from '@/components/Misc';
import { KeyValue } from '@/components/Rows';
import { Screen } from '@/components/Screen';
import { colors, space } from '@/config/theme';
import { formatDate } from '@/lib/dates';
import { ProfileError, useProfile, verifyKyc } from '@/services/profile';

export default function Kyc() {
  const profile = useProfile();
  const [pan, setPan] = useState('');
  const [aadhaar, setAadhaar] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const verified = profile.kyc.status === 'verified';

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
    <Screen>
      {verified ? (
        <Card accentTop>
          <View style={styles.head}>
            <Ionicons name="shield-checkmark" size={36} color={colors.success} />
            <View style={styles.flex}>
              <AppText variant="heading" color={colors.success}>
                KYC verified
              </AppText>
              <AppText variant="small">You can join any scheme without documents.</AppText>
            </View>
          </View>
          <View style={styles.details}>
            <KeyValue label="Name" value={profile.name} />
            <KeyValue label="PAN" value={profile.kyc.panMasked} />
            <KeyValue label="Aadhaar" value={`XXXX XXXX ${profile.kyc.aadhaarLast4}`} />
            {profile.kyc.verifiedOn ? <KeyValue label="Verified on" value={formatDate(profile.kyc.verifiedOn)} /> : null}
          </View>
        </Card>
      ) : (
        <View style={styles.form}>
          <AppText variant="heading">Complete your KYC</AppText>
          <TextField label="PAN" value={pan} onChangeText={(t) => setPan(t.toUpperCase().slice(0, 10))} autoCapitalize="characters" placeholder="ABCDE1234F" />
          <TextField
            label="Last 4 digits of Aadhaar"
            value={aadhaar}
            onChangeText={(t) => setAadhaar(t.replace(/\D/g, '').slice(0, 4))}
            keyboardType="number-pad"
            error={error}
          />
          <Button title="Verify KYC" onPress={submit} loading={busy} />
        </View>
      )}
      <View style={styles.note}>
        <Note icon="shield-checkmark-outline">Your full PAN and Aadhaar numbers are never shown in the app. KYC is simulated in this demo.</Note>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  head: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  details: { marginTop: space.md },
  form: { gap: space.lg },
  note: { marginTop: space.lg },
});
