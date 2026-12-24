import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, outline, radius as radii, shadowOffset } from '@/config/theme';

type Props = {
  children: ReactNode;
  /** Corner radius of the box and its shadow */
  radius?: number;
  /** Fill of the box */
  background?: string;
  /** Outline colour; pass 'transparent' for none */
  borderColor?: string;
  /** Shadow offset; 0 for a flat outlined box */
  offset?: number;
  /** While pressed the box moves onto its shadow, like a key being pushed */
  pressed?: boolean;
  /** Layout of the outer wrapper (margins, flex, width) */
  style?: StyleProp<ViewStyle>;
  /** Padding and layout inside the box */
  contentStyle?: StyleProp<ViewStyle>;
};

/**
 * The app's signature box: a black outline with a hard black shadow down and to the right.
 * Used by cards, buttons, chips and inputs. Drawn with two views, so it looks the same on
 * iOS and Android (native shadows cannot be hard-edged on Android).
 */
export function Raised({
  children,
  radius = radii.lg,
  background = colors.surface,
  borderColor = colors.ink,
  offset = shadowOffset,
  pressed = false,
  style,
  contentStyle,
}: Props) {
  const shift = pressed ? offset * 0.7 : 0;
  return (
    <View style={[{ paddingRight: offset, paddingBottom: offset }, style]}>
      {offset > 0 ? (
        <View style={[styles.shadow, { top: offset, left: offset, borderRadius: radius, backgroundColor: colors.ink }]} />
      ) : null}
      <View
        style={[
          styles.box,
          {
            borderRadius: radius,
            backgroundColor: background,
            borderColor,
            transform: shift ? [{ translateX: shift }, { translateY: shift }] : undefined,
          },
          contentStyle,
        ]}
      >
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  shadow: { position: 'absolute', right: 0, bottom: 0, pointerEvents: 'none' },
  box: { borderWidth: outline, overflow: 'hidden', flexGrow: 1 },
});
