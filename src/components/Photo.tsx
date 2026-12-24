import type { ReactNode } from 'react';
import { Image, StyleSheet, View, type ImageSourcePropType, type StyleProp, type ViewStyle } from 'react-native';

/**
 * Shows a photo filling its box when there is one, otherwise the fallback (a drawing).
 * `shade` darkens the photo so light text on top stays readable.
 */
export function Photo({
  source,
  children,
  style,
  shade = 0,
  accessibilityLabel,
}: {
  source: ImageSourcePropType | undefined;
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
  shade?: number;
  accessibilityLabel?: string;
}) {
  if (!source) return <>{children}</>;
  return (
    <View
      style={[styles.box, style]}
      accessible={!!accessibilityLabel}
      accessibilityLabel={accessibilityLabel}
      accessibilityRole={accessibilityLabel ? 'image' : undefined}
    >
      <Image source={source} style={styles.image} resizeMode="cover" />
      {shade > 0 ? <View style={[StyleSheet.absoluteFill, { backgroundColor: `rgba(0,0,0,${shade})` }]} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { overflow: 'hidden' },
  // Explicit size too: on web an image otherwise takes its natural size and shows zoomed in
  image: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' },
});
