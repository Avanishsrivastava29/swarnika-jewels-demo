import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

import { colors, radius, space } from '@/config/theme';

import { AppText } from './AppText';

/** Small "Demo" label shown on the login, payment and receipt screens */
export function DemoBadge({ onDark = false }: { onDark?: boolean }) {
  return (
    <View
      accessibilityLabel="Demo: no real money or messages"
      style={[styles.demo, onDark ? styles.demoDark : null]}
    >
      <Ionicons name="flask-outline" size={14} color={onDark ? colors.accentOnPrimary : colors.warning} />
      <AppText variant="label" color={onDark ? colors.accentOnPrimary : colors.warning} style={styles.demoText}>
        Demo
      </AppText>
    </View>
  );
}

export type PillTone = 'success' | 'warning' | 'danger' | 'neutral' | 'primary';

const tones: Record<PillTone, { bg: string; fg: string }> = {
  success: { bg: colors.successSoft, fg: colors.success },
  warning: { bg: colors.warningSoft, fg: colors.warning },
  danger: { bg: colors.dangerSoft, fg: colors.danger },
  neutral: { bg: colors.surfaceAlt, fg: colors.textMuted },
  primary: { bg: colors.primarySoft, fg: colors.primary },
};

export function StatusPill({ label, tone }: { label: string; tone: PillTone }) {
  const t = tones[tone];
  return (
    <View style={[styles.pill, { backgroundColor: t.bg }]}>
      <AppText variant="label" color={t.fg} style={styles.pillText} numberOfLines={1}>
        {label}
      </AppText>
    </View>
  );
}

/** Red count bubble for unread notifications */
export function CountBadge({ count }: { count: number }) {
  if (count <= 0) return null;
  return (
    <View style={styles.count}>
      <AppText variant="label" color={colors.textOnPrimary} style={styles.countText} maxFontSizeMultiplier={1}>
        {count > 9 ? '9+' : String(count)}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  demo: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 4,
    paddingHorizontal: space.sm + 2,
    paddingVertical: 3,
    borderRadius: radius.pill,
    backgroundColor: colors.warningSoft,
    borderWidth: 1,
    borderColor: colors.warning,
  },
  demoDark: { backgroundColor: 'transparent', borderColor: colors.accentOnPrimary },
  demoText: { fontSize: 13, lineHeight: 17 },
  pill: { paddingHorizontal: space.sm + 2, paddingVertical: 3, borderRadius: radius.pill, alignSelf: 'flex-start' },
  pillText: { fontSize: 13, lineHeight: 18 },
  count: {
    position: 'absolute',
    top: 4,
    right: 4,
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    paddingHorizontal: 5,
    backgroundColor: colors.danger,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.background,
  },
  countText: { fontSize: 11, lineHeight: 14 },
});
