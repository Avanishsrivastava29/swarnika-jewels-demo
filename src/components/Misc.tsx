import { Ionicons } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { colors, fonts, space } from '@/config/theme';
import { formatChange, formatPercentChange } from '@/lib/format';

import { AppText } from './AppText';

/** Big bold page title with an optional subtitle and something on the right (e.g. a city chip) */
export function TabHeader({ title, subtitle, right }: { title: string; subtitle?: string; right?: ReactNode }) {
  return (
    <View style={styles.header}>
      <View style={styles.headerText}>
        <AppText variant="title" accessibilityRole="header">
          {title}
        </AppText>
        {subtitle ? <AppText variant="small">{subtitle}</AppText> : null}
      </View>
      {right ? <View style={styles.headerRight}>{right}</View> : null}
    </View>
  );
}

/** ▲ +₹55 (0.42%) in green, or ▼ in red */
export function RateChange({
  amount,
  percent,
  showPercent = false,
  onDark = false,
}: {
  amount: number;
  percent?: number;
  showPercent?: boolean;
  onDark?: boolean;
}) {
  const up = amount > 0;
  const flat = amount === 0;
  const color = flat ? (onDark ? colors.accentOnPrimary : colors.textMuted) : up ? colors.success : colors.danger;
  const label = flat
    ? 'No change'
    : `${formatChange(amount)}${showPercent && percent !== undefined ? ` (${formatPercentChange(percent)})` : ''}`;
  return (
    <View
      style={styles.change}
      accessibilityLabel={
        flat ? 'No change from yesterday' : `${up ? 'Up' : 'Down'} ${formatChange(Math.abs(amount))} from yesterday`
      }
    >
      {!flat ? <Ionicons name={up ? 'caret-up' : 'caret-down'} size={14} color={color} /> : null}
      <AppText variant="smallStrong" color={color} numberOfLines={1}>
        {label}
      </AppText>
    </View>
  );
}

/** Circle with initials */
export function Avatar({ initials, size = 64 }: { initials: string; size?: number }) {
  return (
    <View style={[styles.avatar, { width: size, height: size, borderRadius: size / 2 }]}>
      <AppText style={{ fontFamily: fonts.bold, fontSize: size * 0.38, lineHeight: size * 0.48 }} color={colors.textOnPrimary}>
        {initials}
      </AppText>
    </View>
  );
}

/** Soft note box, for demo hints and important information */
export function Note({
  children,
  icon = 'information-circle-outline',
  tone = 'info',
}: {
  children: ReactNode;
  icon?: 'information-circle-outline' | 'flask-outline' | 'shield-checkmark-outline' | 'alert-circle-outline';
  tone?: 'info' | 'warning' | 'success' | 'danger';
}) {
  const palette = {
    info: { bg: colors.surfaceAlt, fg: colors.text, icon: colors.text },
    warning: { bg: colors.warningSoft, fg: colors.warning, icon: colors.warning },
    success: { bg: colors.successSoft, fg: colors.success, icon: colors.success },
    danger: { bg: colors.dangerSoft, fg: colors.danger, icon: colors.danger },
  }[tone];
  return (
    <View style={[styles.note, { backgroundColor: palette.bg }]}>
      <Ionicons name={icon} size={20} color={palette.icon} style={styles.noteIcon} />
      <AppText variant="small" color={palette.fg} style={styles.noteText}>
        {children}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.md,
    marginBottom: space.lg,
  },
  headerText: { flex: 1, gap: 2 },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  change: { flexDirection: 'row', alignItems: 'center', gap: 2, flexShrink: 1 },
  avatar: {
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: colors.ink,
  },
  note: { flexDirection: 'row', gap: space.sm, padding: space.md, borderRadius: 12, alignItems: 'flex-start' },
  noteIcon: { marginTop: 1 },
  noteText: { flex: 1 },
});
