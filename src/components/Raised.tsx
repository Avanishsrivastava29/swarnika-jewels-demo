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
  /** Colour of the hard shadow */
  shadowColor?: string;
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
 * Used by cards, buttons, chips and inputs. The shadow and the outlined face are drawn behind
 * the content, so the box looks the same on iOS and Android (native shadows cannot be
 * hard-edged on Android) and the content alone decides its size.
 *
 * Do not put flexGrow or flex on the content here: Android and iOS then stretch the box into
 * any spare height, which the web version does not show.
 */
export function Raised({
  children,
  radius = radii.lg,
  background = colors.surface,
  borderColor = colors.ink,
  shadowColor = colors.ink,
  offset = shadowOffset,
  pressed = false,
  style,
  contentStyle,
}: Props) {
  const shift = pressed ? offset * 0.7 : 0;
  const transform = shift ? [{ translateX: shift }, { translateY: shift }] : undefined;
  return (
    <View style={[{ paddingRight: offset, paddingBottom: offset }, style]}>
      {offset > 0 ? (
        <View
          style={[
            styles.layer,
            { top: offset, left: offset, right: 0, bottom: 0, borderRadius: radius, backgroundColor: shadowColor },
          ]}
        />
      ) : null}
      <View
        style={[
          styles.layer,
          styles.face,
          { right: offset, bottom: offset, borderRadius: radius, backgroundColor: background, borderColor, transform },
        ]}
      />
      <View style={[styles.content, { borderRadius: Math.max(0, radius - outline), transform }, contentStyle]}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  layer: { position: 'absolute', pointerEvents: 'none' },
  face: { top: 0, left: 0, borderWidth: outline },
  content: { margin: outline, overflow: 'hidden' },
});
