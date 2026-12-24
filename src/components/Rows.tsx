import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps, ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { colors, radius, space } from '@/config/theme';

import { AppText } from './AppText';

type IconName = ComponentProps<typeof Ionicons>['name'];

/** Tappable settings-style row with an icon, title, optional subtitle and value */
export function ListRow({
  icon,
  title,
  subtitle,
  value,
  right,
  onPress,
  danger = false,
  showChevron = true,
}: {
  icon?: IconName;
  title: string;
  subtitle?: string;
  value?: string;
  right?: ReactNode;
  onPress?: () => void;
  danger?: boolean;
  showChevron?: boolean;
}) {
  const body = (
    <>
      {icon ? (
        <View style={[styles.iconWrap, danger ? styles.iconDanger : null]}>
          <Ionicons name={icon} size={22} color={danger ? colors.danger : colors.primary} />
        </View>
      ) : null}
      <View style={styles.text}>
        <AppText variant="bodyStrong" color={danger ? colors.danger : colors.text}>
          {title}
        </AppText>
        {subtitle ? <AppText variant="small">{subtitle}</AppText> : null}
      </View>
      {value ? (
        <AppText variant="small" style={styles.value} numberOfLines={1}>
          {value}
        </AppText>
      ) : null}
      {right}
      {onPress && showChevron ? <Ionicons name="chevron-forward" size={20} color={colors.textMuted} /> : null}
    </>
  );
  if (!onPress) return <View style={styles.row}>{body}</View>;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={subtitle ? `${title}. ${subtitle}` : title}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed ? styles.pressed : null]}
    >
      {body}
    </Pressable>
  );
}

/** Groups rows in a bordered card with dividers */
export function RowGroup({ children }: { children: ReactNode }) {
  return <View style={styles.group}>{children}</View>;
}

export function Divider({ inset = 0 }: { inset?: number }) {
  return <View style={[styles.divider, { marginLeft: inset }]} />;
}

/** Label on the left, value on the right; wraps cleanly on small phones */
export function KeyValue({
  label,
  value,
  emphasis = false,
  valueColor,
  hint,
}: {
  label: string;
  value: string;
  emphasis?: boolean;
  valueColor?: string;
  hint?: string;
}) {
  return (
    <View style={styles.kv}>
      <View style={styles.kvLabel}>
        <AppText variant={emphasis ? 'bodyStrong' : 'body'} color={emphasis ? colors.text : colors.textMuted}>
          {label}
        </AppText>
        {hint ? <AppText variant="small">{hint}</AppText> : null}
      </View>
      <AppText
        variant={emphasis ? 'numberSmall' : 'bodyStrong'}
        color={valueColor ?? colors.text}
        align="right"
        style={styles.kvValue}
      >
        {value}
      </AppText>
    </View>
  );
}

/** Section title with an optional link on the right */
export function SectionHeader({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <View style={styles.section}>
      <AppText variant="heading" style={styles.sectionTitle} accessibilityRole="header">
        {title}
      </AppText>
      {action && onAction ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={action}
          onPress={onAction}
          hitSlop={12}
          style={({ pressed }) => [styles.sectionAction, pressed ? styles.pressedText : null]}
        >
          <AppText variant="smallStrong" color={colors.primary}>
            {action}
          </AppText>
          <Ionicons name="chevron-forward" size={16} color={colors.primary} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    paddingVertical: space.md,
    paddingHorizontal: space.lg,
    backgroundColor: colors.surface,
  },
  pressed: { backgroundColor: colors.primarySoft },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconDanger: { backgroundColor: colors.dangerSoft },
  text: { flex: 1, gap: 2 },
  value: { maxWidth: '40%' },
  group: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    backgroundColor: colors.surface,
  },
  divider: { height: 1, backgroundColor: colors.border },
  kv: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: space.md,
    paddingVertical: space.sm,
    flexWrap: 'wrap',
  },
  kvLabel: { flexShrink: 1, flexGrow: 1, flexBasis: 96 },
  kvValue: { flexShrink: 0, maxWidth: '100%' },
  section: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: space.xxl,
    marginBottom: space.md,
    gap: space.md,
  },
  sectionTitle: { flexShrink: 1 },
  sectionAction: { flexDirection: 'row', alignItems: 'center', gap: 2, minHeight: 44 },
  pressedText: { opacity: 0.6 },
});
