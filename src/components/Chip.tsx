import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { colors, radius, space } from '@/config/theme';

import { AppText } from './AppText';
import { Raised } from './Raised';

type Props = {
  label: string;
  selected?: boolean;
  onPress: () => void;
  icon?: ComponentProps<typeof Ionicons>['name'];
  disabled?: boolean;
  /** Colour when selected: crimson (choices) or black (filters) */
  selectedTone?: 'primary' | 'dark';
};

/** Pill with an outline and a small hard shadow, grey until selected */
export function Chip({ label, selected = false, onPress, icon, disabled = false, selectedTone = 'primary' }: Props) {
  const selectedBg = selectedTone === 'dark' ? colors.ink : colors.primary;
  const fg = selected ? colors.textOnPrimary : colors.text;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected, disabled }}
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      style={disabled ? styles.disabled : null}
    >
      {({ pressed }) => (
        <Raised
          radius={radius.pill}
          offset={2.5}
          pressed={pressed}
          background={selected ? selectedBg : colors.surfaceAlt}
          contentStyle={styles.chip}
        >
          {icon ? <Ionicons name={icon} size={16} color={fg} /> : null}
          <AppText variant="smallStrong" color={fg} numberOfLines={1} style={styles.label}>
            {label}
          </AppText>
        </Raised>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    minHeight: 40,
    paddingHorizontal: space.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  label: { fontSize: 15 },
  disabled: { opacity: 0.4 },
});
