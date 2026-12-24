import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Chip } from '@/components/Chip';
import { FieldLabel, TextField } from '@/components/Inputs';
import { LoginGate } from '@/components/LoginGate';
import { Screen } from '@/components/Screen';
import { space } from '@/config/theme';
import type { Address } from '@/lib/types';
import { INDIAN_STATES, ProfileError, updateAddress, useProfile } from '@/services/profile';

export default function MyAddress() {
  const profile = useProfile();
  const [address, setAddress] = useState<Address>(profile.address);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const set = (key: keyof Address) => (value: string) => {
    setError(null);
    setAddress((a) => ({ ...a, [key]: value }));
  };

  const save = async () => {
    setError(null);
    setSaving(true);
    try {
      await updateAddress(address);
      router.back();
    } catch (e) {
      setError(e instanceof ProfileError ? e.message : 'Could not save. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <LoginGate title="My Address">
      <Screen title="My Address" footer={<Button title="Save address" onPress={save} loading={saving} />}>
        <View style={styles.form}>
          <TextField
            label="House / flat and street"
            required
            value={address.line1}
            onChangeText={set('line1')}
            placeholder="e.g. B-214, Sector 12"
          />
          <TextField label="Area or landmark" value={address.line2} onChangeText={set('line2')} placeholder="e.g. Gomti Nagar" />
          <TextField label="City" required value={address.city} onChangeText={set('city')} autoCapitalize="words" />
          <View style={styles.group}>
            <FieldLabel label="State" required />
            <View style={styles.chips}>
              {INDIAN_STATES.map((s) => (
                <Chip key={s} label={s} selected={address.state === s} onPress={() => set('state')(s)} />
              ))}
            </View>
          </View>
          <TextField
            label="PIN code"
            required
            value={address.pin}
            onChangeText={(t) => set('pin')(t.replace(/\D/g, '').slice(0, 6))}
            keyboardType="number-pad"
            placeholder="226010"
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
