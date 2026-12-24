import { useId, type ReactNode } from 'react';
import { Image, StyleSheet, View, type ImageSourcePropType, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

type Side = 'left' | 'right' | 'bottom';

/** Gradient direction for each side: dark on that side, clear on the opposite one */
const DIRECTIONS: Record<Side, { x1: string; y1: string; x2: string; y2: string }> = {
  left: { x1: '0', y1: '0', x2: '1', y2: '0' },
  right: { x1: '1', y1: '0', x2: '0', y2: '0' },
  bottom: { x1: '0', y1: '1', x2: '0', y2: '0' },
};

/**
 * Shows a photo filling its box when there is one, otherwise the fallback (a drawing).
 * `shade` darkens the whole photo; `shadeSide` darkens it towards the side that carries text,
 * so the text stays readable and the jewellery stays bright.
 */
export function Photo({
  source,
  children,
  style,
  shade = 0,
  shadeSide,
  accessibilityLabel,
}: {
  source: ImageSourcePropType | undefined;
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
  shade?: number;
  shadeSide?: Side;
  accessibilityLabel?: string;
}) {
  const id = `shade${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  if (!source) return <>{children}</>;
  return (
    <View
      style={[styles.box, style]}
      accessible={!!accessibilityLabel}
      accessibilityLabel={accessibilityLabel}
      accessibilityRole={accessibilityLabel ? 'image' : undefined}
    >
      {/* Android: decode at the size shown, so a grid of photos opens quickly */}
      <Image source={source} style={styles.image} resizeMode="cover" resizeMethod="resize" />
      {shade > 0 ? <View style={[StyleSheet.absoluteFill, { backgroundColor: `rgba(0,0,0,${shade})` }]} /> : null}
      {shadeSide ? (
        <View style={StyleSheet.absoluteFill}>
          <Svg width="100%" height="100%">
            <Defs>
              <LinearGradient id={id} {...DIRECTIONS[shadeSide]}>
                <Stop offset="0" stopColor="#120406" stopOpacity={0.86} />
                <Stop offset="0.5" stopColor="#120406" stopOpacity={shadeSide === 'bottom' ? 0.16 : 0.56} />
                <Stop offset="1" stopColor="#120406" stopOpacity={0.04} />
              </LinearGradient>
            </Defs>
            <Rect x="0" y="0" width="100%" height="100%" fill={`url(#${id})`} />
          </Svg>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { overflow: 'hidden' },
  // Explicit size too: on web an image otherwise takes its natural size and shows zoomed in
  image: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' },
});
