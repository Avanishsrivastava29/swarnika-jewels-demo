import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { colors, space } from '@/config/theme';

import { TabHeader } from './Misc';

type Props = {
  children: ReactNode;
  /** Big bold title at the top of the content, e.g. "Our Plans" */
  title?: string;
  subtitle?: string;
  /** Shown to the right of the title (a city chip, an avatar) */
  titleRight?: ReactNode;
  /** Sticky area at the bottom, usually the main button */
  footer?: ReactNode;
  scroll?: boolean;
  padded?: boolean;
  /**
   * Safe-area edges to pad. Screens under a stack header use the default (bottom);
   * tab screens use ['top']; full-screen flows use ['top', 'bottom'].
   */
  edges?: Edge[];
  contentStyle?: StyleProp<ViewStyle>;
  background?: string;
  /** Soft pink-peach wash behind the content (Profile and Customer care) */
  wash?: boolean;
};

/** Soft vertical gradient used behind the Profile and Customer care tabs */
export function Wash() {
  const stops = colors.wash;
  return (
    <View style={styles.wash}>
      <Svg width="100%" height="100%" preserveAspectRatio="none">
        <Defs>
          <LinearGradient id="wash" x1="0" y1="0" x2="0.35" y2="1">
            {stops.map((c, i) => (
              <Stop key={c + i} offset={i / (stops.length - 1)} stopColor={c} />
            ))}
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill="url(#wash)" />
      </Svg>
    </View>
  );
}

export function Screen({
  children,
  title,
  subtitle,
  titleRight,
  footer,
  scroll = true,
  padded = true,
  edges = ['bottom', 'left', 'right'],
  contentStyle,
  background = colors.background,
  wash = false,
}: Props) {
  const bodyEdges = footer ? edges.filter((e) => e !== 'bottom') : edges;
  // Screens without the top edge sit under a stack header, so the keyboard offset includes it.
  const keyboardOffset = edges.includes('top') ? 0 : 96;
  // Tab screens have no header above them, so their title needs a little more room
  const isTab = padded && edges.includes('top');
  const heading = title ? <TabHeader title={title} subtitle={subtitle} right={titleRight} /> : null;
  return (
    <SafeAreaView edges={bodyEdges} style={[styles.root, { backgroundColor: background }]}>
      {wash ? <Wash /> : null}
      <KeyboardAvoidingView
        style={styles.root}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? keyboardOffset : 0}
      >
        {scroll ? (
          <ScrollView
            style={styles.root}
            contentContainerStyle={[padded ? styles.padded : null, isTab ? styles.tabTop : null, styles.grow, contentStyle]}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {heading}
            {children}
          </ScrollView>
        ) : (
          <View style={[styles.root, padded ? styles.padded : null, contentStyle]}>
            {heading}
            {children}
          </View>
        )}
        {footer ? (
          <SafeAreaView edges={['bottom']} style={[styles.footer, wash ? styles.footerClear : null]}>
            {footer}
          </SafeAreaView>
        ) : null}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  grow: { flexGrow: 1 },
  padded: { paddingHorizontal: space.xl, paddingTop: space.sm, paddingBottom: space.xxxl },
  tabTop: { paddingTop: space.lg },
  wash: { ...StyleSheet.absoluteFill },
  footer: {
    paddingHorizontal: space.xl,
    paddingTop: space.md,
    paddingBottom: space.md,
    backgroundColor: colors.background,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#CFCACB',
    gap: space.md,
  },
  footerClear: { backgroundColor: 'transparent', borderTopWidth: 0 },
});
