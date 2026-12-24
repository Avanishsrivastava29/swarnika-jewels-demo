import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, radius, space } from '@/config/theme';

type Props = {
  children: ReactNode;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  /** Thin gold line along the top edge, for highlighted cards */
  accentTop?: boolean;
  accessibilityLabel?: string;
  tone?: 'surface' | 'soft' | 'primary';
};

export function Card({ children, onPress, style, accentTop = false, accessibilityLabel, tone = 'surface' }: Props) {
  const toneStyle = tone === 'primary' ? styles.primary : tone === 'soft' ? styles.soft : null;
  const content = (
    <>
      {accentTop ? <View style={styles.accent} /> : null}
      {children}
    </>
  );
  if (onPress) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        onPress={onPress}
        style={({ pressed }) => [styles.card, toneStyle, pressed ? styles.pressed : null, style]}
      >
        {content}
      </Pressable>
    );
  }
  return <View style={[styles.card, toneStyle, style]}>{content}</View>;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radius.lg,
    padding: space.lg,
    overflow: 'hidden',
  },
  soft: { backgroundColor: colors.surfaceAlt, borderColor: colors.surfaceAlt },
  primary: { backgroundColor: colors.primary, borderColor: colors.primary },
  pressed: { opacity: 0.88 },
  accent: { position: 'absolute', top: 0, left: 0, right: 0, height: 3, backgroundColor: colors.accent },
});
