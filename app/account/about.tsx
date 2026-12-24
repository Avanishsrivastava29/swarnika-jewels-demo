import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Screen } from '@/components/Screen';
import { colors, space } from '@/config/theme';
import { useAbout } from '@/services/content';

export default function About() {
  const paragraphs = useAbout();
  return (
    <Screen title="About Us">
      <View style={styles.text}>
        {paragraphs.map((p) => (
          <AppText key={p.slice(0, 24)} variant="body" color={colors.text} style={styles.paragraph}>
            {p}
          </AppText>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  text: { gap: space.lg },
  paragraph: { lineHeight: 25 },
});
