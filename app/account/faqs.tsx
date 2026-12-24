import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Screen } from '@/components/Screen';
import { colors, radius, space } from '@/config/theme';
import { useFaqs } from '@/services/content';

export default function Faqs() {
  const faqs = useFaqs();
  const [open, setOpen] = useState<number | null>(0);
  return (
    <Screen>
      <View style={styles.list}>
        {faqs.map((f, i) => {
          const expanded = open === i;
          return (
            <View key={f.q} style={styles.item}>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ expanded }}
                onPress={() => setOpen(expanded ? null : i)}
                style={styles.question}
              >
                <AppText variant="bodyStrong" style={styles.flex}>
                  {f.q}
                </AppText>
                <Ionicons name={expanded ? 'chevron-up' : 'chevron-down'} size={22} color={colors.primary} />
              </Pressable>
              {expanded ? (
                <AppText variant="body" color={colors.textMuted} style={styles.answer}>
                  {f.a}
                </AppText>
              ) : null}
            </View>
          );
        })}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  list: { gap: space.sm },
  item: { backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border },
  question: { flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.lg, minHeight: 60 },
  answer: { paddingHorizontal: space.lg, paddingBottom: space.lg },
});
