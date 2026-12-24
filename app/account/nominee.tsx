import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Chip } from '@/components/Chip';
import { TextField } from '@/components/Inputs';
import { Note } from '@/components/Misc';
import { LoginGate } from '@/components/LoginGate';
import { Screen } from '@/components/Screen';
import { colors, space } from '@/config/theme';
import { NOMINEE_RELATIONS, nomineeError, ProfileError, updateNominee, useProfile } from '@/services/profile';

export default function NomineeScreenGate() {
  return (
    <LoginGate title="Nominee">
      <NomineeScreen />
    </LoginGate>
  );
}

function NomineeScreen() {
  const profile = useProfile();
  const [name, setName] = useState(profile.nominee.name);
  const [relation, setRelation] = useState(profile.nominee.relation);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const save = async () => {
    const problem = nomineeError({ name, relation });
    if (problem) {
      setError(problem);
      return;
    }
    setSaving(true);
    try {
      await updateNominee({ name, relation });
      router.back();
    } catch (e) {
      setError(e instanceof ProfileError ? e.message : 'Could not save. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen title="Nominee" footer={<Button title="Save nominee" onPress={save} loading={saving} />}>
      <View style={styles.form}>
        <AppText variant="body" color={colors.textMuted}>
          Your nominee can claim your saved gold if something happens to you.
        </AppText>
        <TextField label="Nominee’s full name" value={name} onChangeText={setName} autoCapitalize="words" error={error} />
        <AppText variant="smallStrong">Relationship</AppText>
        <View style={styles.chips}>
          {NOMINEE_RELATIONS.map((r) => (
            <Chip key={r} label={r} selected={relation === r} onPress={() => setRelation(r)} />
          ))}
        </View>
        <Note>
          This becomes the default nominee for new schemes. Existing scheme accounts keep the nominee chosen when you joined.
        </Note>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  form: { gap: space.lg },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
});
