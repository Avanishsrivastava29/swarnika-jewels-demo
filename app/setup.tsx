import { Ionicons } from '@expo/vector-icons';
import { Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Chip } from '@/components/Chip';
import { FieldLabel, TextField } from '@/components/Inputs';
import { finishLogin } from '@/components/navigation';
import { Screen } from '@/components/Screen';
import { colors, space } from '@/config/theme';
import type { Gender } from '@/lib/types';
import { formatDobInput } from '@/lib/validation';
import { AuthError, completeProfile, GENDERS } from '@/services/auth';
import { CITY_SUGGESTIONS, useProfile } from '@/services/profile';

/** "Complete Your Profile": asked once, after the first login */
export default function Setup() {
  const { next } = useLocalSearchParams<{ next?: string }>();
  const profile = useProfile();
  const [name, setName] = useState(profile.name);
  const [dob, setDob] = useState(profile.dob);
  const [gender, setGender] = useState<Gender>(profile.gender);
  const [city, setCity] = useState(profile.city);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setError(null);
    setSaving(true);
    try {
      await completeProfile({ name, dob, gender, city });
      finishLogin(next);
    } catch (e) {
      setError(e instanceof AuthError ? e.message : 'Could not save. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Stack.Screen options={{ headerBackVisible: false, gestureEnabled: false }} />
      <Screen
        title={'Complete\nYour Profile'}
        titleRight={
          <View style={styles.avatar}>
            <Ionicons name="person-circle-outline" size={42} color={colors.primary} />
          </View>
        }
        footer={<Button title="Next" onPress={save} loading={saving} />}
      >
        <View style={styles.form}>
          <TextField
            label="Customer Name"
            required
            value={name}
            onChangeText={setName}
            autoCapitalize="words"
            textContentType="name"
            autoComplete="name"
            placeholder="e.g. Priya Sharma"
          />
          <TextField
            label="DOB"
            required
            value={dob}
            onChangeText={(t) => setDob(formatDobInput(t))}
            keyboardType="number-pad"
            placeholder="YYYY-MM-DD"
            hint="You must be 18 or older."
          />
          <View style={styles.group}>
            <FieldLabel label="Gender" />
            <View style={styles.chips}>
              {GENDERS.map((g) => (
                <Chip key={g} label={g} selected={gender === g} onPress={() => setGender(g)} />
              ))}
            </View>
          </View>
          <TextField label="City" required value={city} onChangeText={setCity} autoCapitalize="words" error={error} />
          <View style={styles.chips}>
            {CITY_SUGGESTIONS.map((c) => (
              <Chip key={c} label={c} selected={city === c} onPress={() => setCity(c)} icon="location-outline" />
            ))}
          </View>
          <AppText variant="small">We use your name on receipts and your city to suggest the nearest showroom.</AppText>
        </View>
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  avatar: { marginTop: space.xs },
  form: { gap: space.xl },
  group: { gap: space.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
});
