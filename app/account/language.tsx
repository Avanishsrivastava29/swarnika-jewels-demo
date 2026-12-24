import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { showMessage } from '@/components/dialogs';
import { Note } from '@/components/Misc';
import { Divider, ListRow, RowGroup } from '@/components/Rows';
import { Screen } from '@/components/Screen';
import { colors, space } from '@/config/theme';
import { useLanguages } from '@/services/content';

/** Language picker. The demo is in English; other languages show what the real app would offer. */
export default function Language() {
  const languages = useLanguages();
  return (
    <Screen title="Language">
      <RowGroup>
        {languages.map((l, i) => (
          <View key={l.code}>
            {i > 0 ? <Divider /> : null}
            <ListRow
              title={l.native}
              subtitle={l.native === l.label ? undefined : l.label}
              onPress={
                l.code === 'en'
                  ? undefined
                  : () =>
                      showMessage(
                        l.label,
                        `The demo is in English. The real app can be translated into ${l.label} before launch.`,
                      )
              }
              showChevron={false}
              right={l.code === 'en' ? <Ionicons name="checkmark-circle" size={24} color={colors.primary} /> : undefined}
            />
          </View>
        ))}
      </RowGroup>
      <View style={styles.note}>
        <Note icon="flask-outline">Demo: the app is in English. Hindi and Urdu would be added for the real launch.</Note>
      </View>
      <AppText variant="small" style={styles.small}>
        Prices, rates and receipts always show numbers in the Indian format, whatever the language.
      </AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  note: { marginTop: space.xl },
  small: { marginTop: space.lg },
});
