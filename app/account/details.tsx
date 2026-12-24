import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Chip } from '@/components/Chip';
import { TextField } from '@/components/Inputs';
import { Screen } from '@/components/Screen';
import { space } from '@/config/theme';
import { formatMobile } from '@/lib/format';
import { CITY_SUGGESTIONS, ProfileError, updatePersonalDetails, useProfile } from '@/services/profile';

export default function PersonalDetails() {
  const profile = useProfile();
  const [name, setName] = useState(profile.name);
  const [city, setCity] = useState(profile.city);
  const [email, setEmail] = useState(profile.email);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setError(null);
    setSaving(true);
    try {
      await updatePersonalDetails({ name, city, email });
      router.back();
    } catch (e) {
      setError(e instanceof ProfileError ? e.message : 'Could not save. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen footer={<Button title="Save changes" onPress={save} loading={saving} />}>
      <View style={styles.form}>
        <TextField label="Full name" value={name} onChangeText={setName} autoCapitalize="words" />
        <TextField label="City" value={city} onChangeText={setCity} autoCapitalize="words" />
        <View style={styles.chips}>
          {CITY_SUGGESTIONS.map((c) => (
            <Chip key={c} label={c} selected={city === c} onPress={() => setCity(c)} icon="location-outline" />
          ))}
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
          hint="Your mobile number is your login. To change it, log out and log in with the new number."
          error={error}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  form: { gap: space.lg },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, marginTop: -space.sm },
});
