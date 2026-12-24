import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Screen } from '@/components/Screen';
import { colors, space } from '@/config/theme';
import { useAppTerms } from '@/services/content';

export default function Terms() {
  const sections = useAppTerms();
  return (
    <Screen title="Terms and Policies">
      <View style={styles.list}>
        {sections.map((s) => (
          <View key={s.title} style={styles.section}>
            <AppText variant="heading">{s.title}</AppText>
            <AppText variant="body" color={colors.textMuted}>
              {s.body}
            </AppText>
          </View>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { gap: space.xl },
  section: { gap: space.sm },
});
