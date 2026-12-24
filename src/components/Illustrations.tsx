import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Ellipse, Path, Polyline, Rect } from 'react-native-svg';

import { colors, space } from '@/config/theme';

import { AppText } from './AppText';
import { Button } from './Button';
import { ProductArt } from './ProductArt';

const METAL = colors.accent;
const METAL_DARK = '#7E5C22';

/** Onboarding slide artwork */
export function OnboardingArt({ kind, size = 240 }: { kind: 'rates' | 'save' | 'buy'; size?: number }) {
  return (
    <View style={[styles.disc, { width: size, height: size, borderRadius: size / 2 }]}>
      {kind === 'rates' ? (
        <Svg width={size * 0.78} height={size * 0.6} viewBox="0 0 200 150">
          <Rect x={4} y={4} width={192} height={142} rx={16} fill={colors.surface} stroke={colors.border} strokeWidth={2} />
          <Rect x={20} y={20} width={70} height={10} rx={5} fill={colors.surfaceAlt} />
          <Rect x={20} y={38} width={110} height={16} rx={6} fill={colors.primary} />
          <Polyline
            points="20,124 44,112 64,118 88,96 110,104 134,82 156,88 180,62"
            fill="none"
            stroke={colors.primary}
            strokeWidth={4}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <Circle cx={180} cy={62} r={8} fill={METAL} stroke={colors.surface} strokeWidth={3} />
          <Path d="M160 30 L172 18 L184 30" stroke={colors.success} strokeWidth={4} fill="none" strokeLinecap="round" />
        </Svg>
      ) : null}
      {kind === 'save' ? (
        <Svg width={size * 0.8} height={size * 0.6} viewBox="0 0 200 150">
          {[
            { x: 50, n: 2 },
            { x: 100, n: 4 },
            { x: 150, n: 6 },
          ].map((stack) =>
            Array.from({ length: stack.n }, (_, j) => (
              <Ellipse
                key={`${stack.x}-${j}`}
                cx={stack.x}
                cy={132 - j * 13}
                rx={22}
                ry={8}
                fill={METAL}
                stroke={METAL_DARK}
                strokeWidth={2}
              />
            )),
          )}
          <Path d="M40 40 Q100 0 160 30" stroke={colors.primary} strokeWidth={3} fill="none" strokeDasharray="6 6" />
          <Path d="M150 20 L162 30 L148 38" stroke={colors.primary} strokeWidth={3} fill="none" strokeLinecap="round" />
        </Svg>
      ) : null}
      {kind === 'buy' ? <ProductArt category="Necklaces" variant={0} size={size * 0.72} /> : null}
    </View>
  );
}

export function EmptyState({
  icon,
  title,
  body,
  action,
  onAction,
}: {
  icon: ComponentProps<typeof Ionicons>['name'];
  title: string;
  body: string;
  action?: string;
  onAction?: () => void;
}) {
  return (
    <View style={styles.empty}>
      <View style={styles.emptyIcon}>
        <Ionicons name={icon} size={34} color={colors.accent} />
      </View>
      <AppText variant="heading" align="center">
        {title}
      </AppText>
      <AppText variant="body" color={colors.textMuted} align="center">
        {body}
      </AppText>
      {action && onAction ? <Button title={action} onPress={onAction} variant="secondary" style={styles.emptyButton} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  disc: { backgroundColor: colors.accentSoft, alignItems: 'center', justifyContent: 'center', alignSelf: 'center' },
  empty: { alignItems: 'center', gap: space.md, paddingVertical: space.xxxl, paddingHorizontal: space.lg },
  emptyIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyButton: { alignSelf: 'stretch', marginTop: space.sm },
});
