import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { IdentificationList } from '@/components/Identification';
import { LoginGate } from '@/components/LoginGate';
import { Note } from '@/components/Misc';
import { Screen } from '@/components/Screen';
import { space } from '@/config/theme';

/** Identity documents (KYC). At least one is needed to join a plan. */
export default function Identification() {
  return (
    <LoginGate title="Identification">
      <Screen title="Identification">
        <AppText variant="small" style={styles.intro}>
          Please add <AppText variant="smallStrong">at least one</AppText> identification document. It is needed to join a plan.
        </AppText>
        <IdentificationList />
        <View style={styles.note}>
          <Note icon="shield-checkmark-outline">
            Full document numbers are never shown in the app. The check is simulated in this demo.
          </Note>
        </View>
      </Screen>
    </LoginGate>
  );
}

const styles = StyleSheet.create({
  intro: { marginTop: -space.sm, marginBottom: space.xl },
  note: { marginTop: space.xxl },
});
