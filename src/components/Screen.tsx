import type { ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';

import { colors, space } from '@/config/theme';

type Props = {
  children: ReactNode;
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
};

export function Screen({
  children,
  footer,
  scroll = true,
  padded = true,
  edges = ['bottom', 'left', 'right'],
  contentStyle,
  background = colors.background,
}: Props) {
  const bodyEdges = footer ? edges.filter((e) => e !== 'bottom') : edges;
  // Screens without the top edge sit under a stack header, so the keyboard offset includes it.
  const keyboardOffset = edges.includes('top') ? 0 : 96;
  return (
    <SafeAreaView edges={bodyEdges} style={[styles.root, { backgroundColor: background }]}>
      <KeyboardAvoidingView
        style={styles.root}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? keyboardOffset : 0}
      >
        {scroll ? (
          <ScrollView
            style={styles.root}
            contentContainerStyle={[padded ? styles.padded : null, styles.grow, contentStyle]}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {children}
          </ScrollView>
        ) : (
          <View style={[styles.root, padded ? styles.padded : null, contentStyle]}>{children}</View>
        )}
        {footer ? (
          <SafeAreaView edges={['bottom']} style={styles.footer}>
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
  padded: { padding: space.lg, paddingBottom: space.xxxl },
  footer: {
    paddingHorizontal: space.lg,
    paddingTop: space.md,
    paddingBottom: space.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.background,
    gap: space.sm,
  },
});
