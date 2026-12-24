import { Ionicons } from '@expo/vector-icons';
import { useRef, type ComponentProps, type ReactNode } from 'react';
import { Pressable, StyleSheet, TextInput, View, type TextInputInstance, type TextInputProps } from 'react-native';

import { colors, fonts, radius, space } from '@/config/theme';

import { AppText } from './AppText';

type FieldProps = Omit<TextInputProps, 'style'> & {
  label: string;
  error?: string | null;
  hint?: string;
  prefix?: string;
  leftIcon?: ComponentProps<typeof Ionicons>['name'];
  right?: ReactNode;
};

/** Labelled text input with large text, an optional fixed prefix and an error line */
/** Lighter than muted text, so an example never reads as a filled-in value */
const PLACEHOLDER = '#A39189';

export function TextField({ label, error, hint, prefix, leftIcon, right, ...input }: FieldProps) {
  const ref = useRef<TextInputInstance>(null);
  return (
    <View style={styles.field}>
      <AppText variant="smallStrong" nativeID={`${label}-label`}>
        {label}
      </AppText>
      <Pressable
        onPress={() => ref.current?.focus()}
        style={[styles.box, input.editable === false ? styles.boxReadOnly : null, error ? styles.boxError : null]}
        accessible={false}
      >
        {leftIcon ? <Ionicons name={leftIcon} size={20} color={colors.textMuted} /> : null}
        {prefix ? (
          <View style={styles.prefix}>
            <AppText variant="bodyStrong">{prefix}</AppText>
          </View>
        ) : null}
        <TextInput
          ref={ref}
          placeholderTextColor={PLACEHOLDER}
          accessibilityLabel={label}
          maxFontSizeMultiplier={1.35}
          {...input}
          style={[styles.input, input.editable === false ? styles.inputReadOnly : null]}
        />
        {right}
      </Pressable>
      {error ? (
        <View style={styles.errorRow} accessibilityLiveRegion="polite">
          <Ionicons name="alert-circle" size={16} color={colors.danger} />
          <AppText variant="small" color={colors.danger} style={styles.flex}>
            {error}
          </AppText>
        </View>
      ) : hint ? (
        <AppText variant="small">{hint}</AppText>
      ) : null}
    </View>
  );
}

/** Segmented switch, used for 24K / 22K / 18K and calculator mode */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <View style={styles.segmented} accessibilityRole="tablist">
      {options.map((o) => {
        const selected = o.value === value;
        return (
          <Pressable
            key={o.value}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            accessibilityLabel={o.label}
            onPress={() => onChange(o.value)}
            style={[styles.segment, selected ? styles.segmentSelected : null]}
          >
            <AppText
              variant="smallStrong"
              color={selected ? colors.textOnPrimary : colors.text}
              align="center"
              numberOfLines={1}
            >
              {o.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Large checkbox with label, for accepting terms */
export function Checkbox({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      accessibilityLabel={label}
      onPress={() => onChange(!checked)}
      style={styles.checkRow}
    >
      <View style={[styles.checkbox, checked ? styles.checkboxOn : null]}>
        {checked ? <Ionicons name="checkmark" size={20} color={colors.textOnPrimary} /> : null}
      </View>
      <AppText variant="body" style={styles.flex}>
        {label}
      </AppText>
    </Pressable>
  );
}

/** Round icon button with an optional badge */
export function IconButton({
  icon,
  onPress,
  label,
  badge,
  color = colors.primary,
}: {
  icon: ComponentProps<typeof Ionicons>['name'];
  onPress: () => void;
  label: string;
  badge?: ReactNode;
  color?: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      hitSlop={6}
      style={({ pressed }) => [styles.iconButton, pressed ? styles.iconPressed : null]}
    >
      <Ionicons name={icon} size={24} color={color} />
      {badge}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  field: { gap: 6 },
  boxReadOnly: { backgroundColor: colors.surfaceAlt },
  inputReadOnly: { color: colors.textMuted },
  box: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    paddingHorizontal: space.md,
  },
  boxError: { borderColor: colors.danger },
  prefix: { paddingRight: space.sm, borderRightWidth: 1, borderRightColor: colors.border },
  input: {
    flex: 1,
    minHeight: 52,
    fontFamily: fonts.medium,
    fontSize: 19,
    color: colors.text,
    paddingVertical: space.sm,
  },
  errorRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 6 },
  flex: { flex: 1 },
  segmented: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.md,
    padding: 4,
    gap: 4,
  },
  segment: {
    flex: 1,
    minHeight: 44,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.sm,
  },
  segmentSelected: { backgroundColor: colors.primary },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: 52 },
  checkbox: {
    width: 28,
    height: 28,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  checkboxOn: { backgroundColor: colors.primary },
  iconButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  iconPressed: { backgroundColor: colors.primarySoft },
});
