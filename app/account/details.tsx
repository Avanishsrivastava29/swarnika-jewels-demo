import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Chip } from '@/components/Chip';
import { FieldLabel, TextField } from '@/components/Inputs';
import { LoginGate } from '@/components/LoginGate';
import { Screen } from '@/components/Screen';
import { space } from '@/config/theme';
import { formatMobile } from '@/lib/format';
import type { Gender } from '@/lib/types';
import { formatDobInput } from '@/lib/validation';
import { GENDERS } from '@/services/auth';
import { ProfileError, updatePersonalDetails, useProfile } from '@/services/profile';

export default function PersonalDetails() {
  const profile = useProfile();
  const [name, setName] = useState(profile.name);
  const [dob, setDob] = useState(profile.dob);
  const [gender, setGender] = useState<Gender>(profile.gender);
  const [email, setEmail] = useState(profile.email);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setError(null);
    setSaving(true);
    try {
      await updatePersonalDetails({ name, email, dob, gender });
      router.back();
    } catch (e) {
      setError(e instanceof ProfileError ? e.message : 'Could not save. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <LoginGate title="Personal Details">
      <Screen title="Personal Details" footer={<Button title="Save" onPress={save} loading={saving} />}>
        <View style={styles.form}>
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
          <TextField
            label="Email (optional)"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            placeholder="name@example.com"
          />
          <TextField
            label="Mobile number"
            value={formatMobile(profile.mobile)}
            editable={false}
            hint="Your mobile number is your login. To change it, sign out and log in with the new number."
            error={error}
          />
        </View>
      </Screen>
    </LoginGate>
  );
}

const styles = StyleSheet.create({
  form: { gap: space.xl },
  group: { gap: space.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
});
