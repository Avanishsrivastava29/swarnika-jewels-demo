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
  /** Shares a row equally with the chips next to it, for a fixed set of filters */
  fill?: boolean;
};

/** Pill with an outline and a small hard shadow, grey until selected */
export function Chip({
  label,
  selected = false,
  onPress,
  icon,
  disabled = false,
  selectedTone = 'primary',
  fill = false,
}: Props) {
  const selectedBg = selectedTone === 'dark' ? colors.ink : colors.primary;
  const fg = selected ? colors.textOnPrimary : colors.text;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected, disabled }}
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      style={[fill ? styles.fill : null, disabled ? styles.disabled : null]}
    >
      {({ pressed }) => (
        <Raised
          radius={radius.pill}
          offset={2.5}
          pressed={pressed}
          background={selected ? selectedBg : colors.surfaceAlt}
          contentStyle={[styles.chip, fill ? styles.chipFill : null]}
        >
          {icon ? <Ionicons name={icon} size={16} color={fg} /> : null}
          <AppText
            variant="smallStrong"
            color={fg}
            numberOfLines={1}
            maxFontSizeMultiplier={1.1}
            style={[styles.label, fill ? styles.labelFill : null]}
          >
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
  fill: { flex: 1 },
  chipFill: { minHeight: 38, paddingHorizontal: 2 },
  labelFill: { fontSize: 13 },
  disabled: { opacity: 0.4 },
});
