import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, fonts, radius, space, tapTarget } from '@/config/theme';

import { AppText } from './AppText';
import { Raised } from './Raised';

type Variant = 'primary' | 'secondary' | 'light' | 'ghost' | 'danger';

type Props = {
  title: string;
  onPress: () => void;
  variant?: Variant;
  icon?: ComponentProps<typeof Ionicons>['name'];
  loading?: boolean;
  disabled?: boolean;
  /** Smaller button, e.g. "Join Plan" on cards and in headers */
  compact?: boolean;
  /** Even smaller, for headers and dense cards */
  small?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityHint?: string;
};

const palette: Record<Variant, { bg: string; fg: string; border: string; shadow: boolean }> = {
  primary: { bg: colors.primary, fg: colors.textOnPrimary, border: colors.ink, shadow: true },
  secondary: { bg: colors.surface, fg: colors.text, border: colors.ink, shadow: true },
  light: { bg: colors.surface, fg: colors.primary, border: colors.ink, shadow: true },
  ghost: { bg: 'transparent', fg: colors.primary, border: 'transparent', shadow: false },
  danger: { bg: colors.surface, fg: colors.danger, border: colors.danger, shadow: false },
};

/** Crimson button with a black outline and hard shadow; secondary is white */
export function Button({
  title,
  onPress,
  variant = 'primary',
  icon,
  loading = false,
  disabled = false,
  compact = false,
  small = false,
  style,
  accessibilityHint,
}: Props) {
  const p = palette[variant];
  const inactive = disabled || loading;
  // Not pressable yet: muted face and shadow
  const off = variant === 'primary' && disabled && !loading;
  const bg = off ? colors.primaryDisabled : p.bg;
  const size = small ? styles.small : compact ? styles.compact : styles.regular;
  const iconSize = small ? 15 : compact ? 17 : 20;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: inactive, busy: loading }}
      disabled={inactive}
      onPress={onPress}
      style={style}
    >
      {({ pressed }) => (
        <Raised
          radius={small ? radius.sm + 2 : radius.md}
          background={bg}
          borderColor={off ? colors.primaryDisabled : p.border}
          shadowColor={off ? '#B9B4B5' : undefined}
          offset={p.shadow ? (small ? 2.5 : undefined) : 0}
          pressed={pressed}
          contentStyle={[styles.box, size, !p.shadow && pressed ? styles.flatPressed : null]}
        >
          {loading ? (
            <ActivityIndicator color={p.fg} />
          ) : (
            <View style={styles.row}>
              {icon ? <Ionicons name={icon} size={iconSize} color={p.fg} /> : null}
              <AppText
                color={p.fg}
                align="center"
                // One line that shrinks to fit: with large system text a word must never split
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.75}
                maxFontSizeMultiplier={1.12}
                style={[styles.label, compact ? styles.labelCompact : null, small ? styles.labelSmall : null]}
              >
                {title}
              </AppText>
            </View>
          )}
        </Raised>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  box: { alignItems: 'center', justifyContent: 'center' },
  regular: { minHeight: tapTarget, paddingHorizontal: space.md, paddingVertical: space.sm },
  compact: { minHeight: 40, paddingHorizontal: space.lg, paddingVertical: 6 },
  small: { minHeight: 32, paddingHorizontal: 14, paddingVertical: 4 },
  flatPressed: { backgroundColor: colors.primarySoft },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.sm, flexShrink: 1 },
  label: { fontFamily: fonts.bold, fontSize: 16, lineHeight: 22, flexShrink: 1 },
  labelCompact: { fontSize: 15, lineHeight: 20 },
  labelSmall: { fontSize: 13, lineHeight: 17 },
});
