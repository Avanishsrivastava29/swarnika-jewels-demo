import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { BrandLogo } from '@/components/BrandLogo';
import { Button } from '@/components/Button';
import { Chip } from '@/components/Chip';
import { TextField } from '@/components/Inputs';
import { Note } from '@/components/Misc';
import { Screen } from '@/components/Screen';
import { colors, space } from '@/config/theme';
import { AuthError, completeProfile } from '@/services/auth';
import { CITY_SUGGESTIONS, useProfile } from '@/services/profile';

/** Asked once, after the first login */
export default function Setup() {
  const profile = useProfile();
  const [name, setName] = useState(profile.name);
  const [city, setCity] = useState(profile.city);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setError(null);
    setSaving(true);
    try {
      await completeProfile({ name, city });
      router.replace('/home');
    } catch (e) {
      setError(e instanceof AuthError ? e.message : 'Could not save. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen edges={['top', 'bottom', 'left', 'right']} footer={<Button title="Continue" onPress={save} loading={saving} />}>
      <View style={styles.head}>
        <BrandLogo size={52} />
        <AppText variant="title" accessibilityRole="header">
          Welcome! Tell us about you
        </AppText>
        <AppText variant="body" color={colors.textMuted}>
          We use your name on receipts and your city to show the nearest showroom.
        </AppText>
      </View>

      <View style={styles.form}>
        <TextField
          label="Full name"
          value={name}
          onChangeText={setName}
          autoCapitalize="words"
          textContentType="name"
          autoComplete="name"
          placeholder="e.g. Priya Sharma"
        />
        <TextField
          label="City"
          value={city}
          onChangeText={setCity}
          autoCapitalize="words"
          placeholder="e.g. Lucknow"
          error={error}
        />
        <View style={styles.chips}>
          {CITY_SUGGESTIONS.map((c) => (
            <Chip key={c} label={c} selected={city === c} onPress={() => setCity(c)} icon="location-outline" />
          ))}
        </View>
        <Note icon="flask-outline" tone="warning">
          Demo: filled in with the sample customer. You can change it.
        </Note>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  head: { gap: space.md, marginTop: space.lg, marginBottom: space.xxl },
  form: { gap: space.lg },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
});
