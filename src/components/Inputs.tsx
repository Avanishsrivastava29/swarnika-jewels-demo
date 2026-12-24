import { Ionicons } from '@expo/vector-icons';
import { useRef, type ComponentProps, type ReactNode } from 'react';
import { Pressable, StyleSheet, TextInput, View, type TextInputInstance, type TextInputProps } from 'react-native';

import { colors, fonts, radius, space } from '@/config/theme';

import { AppText } from './AppText';
import { Raised } from './Raised';

type FieldProps = Omit<TextInputProps, 'style'> & {
  label: string;
  /** Keeps the label for screen readers only, when the field explains itself (search) */
  hideLabel?: boolean;
  /** Shows a red * after the label */
  required?: boolean;
  error?: string | null;
  hint?: string;
  prefix?: string;
  leftIcon?: ComponentProps<typeof Ionicons>['name'];
  right?: ReactNode;
};

/** Lighter than muted text, so an example never reads as a filled-in value */
const PLACEHOLDER = '#9A9A9A';

/** Label above the field; the label is bold and required fields get a red star */
export function FieldLabel({ label, required = false }: { label: string; required?: boolean }) {
  return (
    <AppText variant="subheading" style={styles.label}>
      {label}
      {required ? (
        <AppText variant="subheading" color={colors.primary}>
          *
        </AppText>
      ) : null}
    </AppText>
  );
}

/** Labelled text input in an outlined box with a hard shadow */
export function TextField({ label, hideLabel, required, error, hint, prefix, leftIcon, right, ...input }: FieldProps) {
  const ref = useRef<TextInputInstance>(null);
  const readOnly = input.editable === false;
  return (
    <View style={styles.field}>
      {hideLabel ? null : <FieldLabel label={label} required={required} />}
      <Pressable onPress={() => ref.current?.focus()} accessible={false}>
        <Raised
          radius={radius.md}
          background={readOnly ? colors.surfaceAlt : colors.surface}
          borderColor={error ? colors.danger : colors.ink}
          contentStyle={styles.box}
        >
          {leftIcon ? <Ionicons name={leftIcon} size={20} color={colors.textMuted} /> : null}
          {prefix ? (
            <View style={styles.prefix}>
              <AppText variant="bodyStrong">{prefix}</AppText>
            </View>
          ) : null}
          <TextInput
            cursorColor={colors.primary}
            selectionColor={colors.primary}
            ref={ref}
            placeholderTextColor={PLACEHOLDER}
            accessibilityLabel={label}
            maxFontSizeMultiplier={1.35}
            {...input}
            style={[styles.input, readOnly ? styles.inputReadOnly : null, input.multiline ? styles.multiline : null]}
          />
          {right}
        </Raised>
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

/** Tappable field that opens a choice (store, gender, relationship), styled like a text field */
export function SelectField({
  label,
  required,
  value,
  placeholder,
  onPress,
  error,
}: {
  label: string;
  required?: boolean;
  value: string;
  placeholder: string;
  onPress: () => void;
  error?: string | null;
}) {
  return (
    <View style={styles.field}>
      <FieldLabel label={label} required={required} />
      <Pressable accessibilityRole="button" accessibilityLabel={`${label}: ${value || placeholder}`} onPress={onPress}>
        {({ pressed }) => (
          <Raised radius={radius.md} pressed={pressed} borderColor={error ? colors.danger : colors.ink} contentStyle={styles.box}>
            <AppText variant="body" color={value ? colors.text : PLACEHOLDER} style={styles.selectText} numberOfLines={2}>
              {value || placeholder}
            </AppText>
            <Ionicons name="chevron-down" size={20} color={colors.text} />
          </Raised>
        )}
      </Pressable>
      {error ? (
        <View style={styles.errorRow}>
          <Ionicons name="alert-circle" size={16} color={colors.danger} />
          <AppText variant="small" color={colors.danger} style={styles.flex}>
            {error}
          </AppText>
        </View>
      ) : null}
    </View>
  );
}

/** Text tabs with a crimson underline, used for 1W / 1M / 3M, purities and voucher states */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
  stretch = true,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  /** Spread the tabs across the full width */
  stretch?: boolean;
}) {
  return (
    <View style={[styles.segmented, stretch ? null : styles.segmentedCompact]} accessibilityRole="tablist">
      {options.map((o) => {
        const selected = o.value === value;
        return (
          <Pressable
            key={o.value}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            accessibilityLabel={o.label}
            onPress={() => onChange(o.value)}
            style={[styles.segment, stretch ? styles.segmentStretch : null]}
          >
            <AppText
              variant="smallStrong"
              color={selected ? colors.text : colors.textMuted}
              align="center"
              numberOfLines={1}
              style={selected ? styles.segmentTextOn : null}
            >
              {o.label}
            </AppText>
            <View style={[styles.underline, selected ? styles.underlineOn : null]} />
          </Pressable>
        );
      })}
    </View>
  );
}

/** Checkbox with label, for accepting terms. `link` makes part of the label tappable. */
export function Checkbox({
  checked,
  onChange,
  label,
  link,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  link?: { text: string; onPress: () => void };
}) {
  return (
    <View style={styles.checkRow}>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked }}
        accessibilityLabel={link ? `${label} ${link.text}` : label}
        onPress={() => onChange(!checked)}
        hitSlop={10}
        style={[styles.checkbox, checked ? styles.checkboxOn : null]}
      >
        {checked ? <Ionicons name="checkmark" size={18} color={colors.textOnPrimary} /> : null}
      </Pressable>
      <AppText variant="body" style={styles.flex} onPress={() => onChange(!checked)}>
        {link ? `${label} ` : label}
        {link ? (
          <AppText variant="body" color={colors.primary} style={styles.link} onPress={link.onPress}>
            {link.text}
          </AppText>
        ) : null}
      </AppText>
    </View>
  );
}

/** Plain icon button with an optional badge */
export function IconButton({
  icon,
  onPress,
  label,
  badge,
  color = colors.text,
  size = 26,
}: {
  icon: ComponentProps<typeof Ionicons>['name'];
  onPress: () => void;
  label: string;
  badge?: ReactNode;
  color?: string;
  size?: number;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      hitSlop={6}
      style={({ pressed }) => [styles.iconButton, pressed ? styles.iconPressed : null]}
    >
      <Ionicons name={icon} size={size} color={color} />
      {badge}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  field: { gap: space.sm },
  label: { fontSize: 16 },
  box: {
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    paddingHorizontal: space.md,
  },
  prefix: { paddingRight: space.sm, borderRightWidth: 1, borderRightColor: colors.border },
  input: {
    flex: 1,
    minHeight: 50,
    fontFamily: fonts.body,
    fontSize: 17,
    color: colors.text,
    paddingVertical: space.sm,
  },
  multiline: { minHeight: 120, textAlignVertical: 'top', paddingTop: space.md },
  inputReadOnly: { color: colors.textMuted },
  selectText: { flex: 1, paddingVertical: space.sm },
  errorRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 6 },
  flex: { flex: 1 },
  segmented: { flexDirection: 'row', gap: space.xs },
  segmentedCompact: { alignSelf: 'flex-start', gap: space.md },
  segment: { minHeight: 42, alignItems: 'center', justifyContent: 'center', paddingHorizontal: space.xs },
  segmentStretch: { flex: 1 },
  segmentTextOn: { fontFamily: fonts.bold },
  underline: { height: 2, alignSelf: 'stretch', marginTop: 6, backgroundColor: 'transparent', borderRadius: 1 },
  underlineOn: { backgroundColor: colors.primary },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: 48 },
  checkbox: {
    width: 26,
    height: 26,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  checkboxOn: { backgroundColor: colors.primary },
  link: { textDecorationLine: 'underline', fontFamily: fonts.medium },
  iconButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 22 },
  iconPressed: { backgroundColor: colors.surfaceAlt },
});
