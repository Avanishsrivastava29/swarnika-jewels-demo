import type { ReactNode } from 'react';
import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import { colors, radius, space } from '@/config/theme';

import { Raised } from './Raised';

type Tone = 'surface' | 'soft' | 'primary' | 'dark';

type Props = {
  children: ReactNode;
  onPress?: () => void;
  /** Outer layout (margins, flex) */
  style?: StyleProp<ViewStyle>;
  /** Padding and layout inside the card */
  contentStyle?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  tone?: Tone;
  /** Background colour, overriding the tone (plan cards use their own colour) */
  background?: string;
  /** Flat card: outline but no hard shadow */
  flat?: boolean;
  /** Kept for older screens; has no effect in this design */
  accentTop?: boolean;
};

const backgrounds: Record<Tone, string> = {
  surface: colors.surface,
  soft: colors.surfaceAlt,
  primary: colors.primary,
  dark: '#1F1414',
};

/** Outlined card with the hard black shadow */
export function Card({
  children,
  onPress,
  style,
  contentStyle,
  accessibilityLabel,
  tone = 'surface',
  background,
  flat = false,
}: Props) {
  const bg = background ?? backgrounds[tone];
  const inner = [styles.content, contentStyle];
  if (onPress) {
    return (
      <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel} onPress={onPress} style={style}>
        {({ pressed }) => (
          <Raised background={bg} pressed={pressed} offset={flat ? 0 : undefined} contentStyle={inner}>
            {children}
          </Raised>
        )}
      </Pressable>
    );
  }
  return (
    <Raised style={style} background={bg} offset={flat ? 0 : undefined} contentStyle={inner}>
      {children}
    </Raised>
  );
}

const styles = StyleSheet.create({
  content: { padding: space.lg, borderRadius: radius.lg },
});
