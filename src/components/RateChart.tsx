import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { StyleSheet, View, type GestureResponderEvent, type LayoutChangeEvent } from 'react-native';
import Svg, { Circle, Defs, Line, LinearGradient, Path, Stop } from 'react-native-svg';

import { colors, space } from '@/config/theme';
import { formatDayMonth } from '@/lib/dates';
import { formatINR, formatRate } from '@/lib/format';
import type { RatePoint } from '@/lib/types';

import { AppText } from './AppText';
import { Raised } from './Raised';

const PAD_X = 16;
const PAD_TOP = 24;
const PAD_BOTTOM = 10;
const LINE = '#E0AE2E';
const TIP_WIDTH = 138;

/** 2026-10-09 → 09-10-2026, as in the designs */
export function dashDate(dayKey: string): string {
  const [y, m, d] = dayKey.split('-');
  return `${d}-${m}-${y}`;
}

/**
 * Rate history chart. Tap or drag to move the dashed marker; a bubble shows that day's rate
 * and its change from the day before. Opens on today.
 */
export function RateChart({ points, height = 220 }: { points: RatePoint[]; height?: number }) {
  const [width, setWidth] = useState(0);
  const [selected, setSelected] = useState(points.length - 1);

  // Back to today when the purity or range changes
  useEffect(() => setSelected(points.length - 1), [points]);

  const rates = points.map((p) => p.rate);
  const min = Math.min(...rates);
  const max = Math.max(...rates);
  const span = max - min || 1;
  const plotW = Math.max(1, width - PAD_X * 2);
  const plotH = height - PAD_TOP - PAD_BOTTOM;
  const x = (i: number) => PAD_X + (i * plotW) / Math.max(1, points.length - 1);
  const y = (r: number) => PAD_TOP + (1 - (r - min) / span) * plotH;

  const line = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)} ${y(p.rate).toFixed(1)}`).join(' ');
  const area = `${line} L${x(points.length - 1).toFixed(1)} ${height} L${x(0).toFixed(1)} ${height} Z`;

  const onLayout = (e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width);
  const onTouch = (e: GestureResponderEvent) => {
    if (width === 0) return;
    const step = plotW / Math.max(1, points.length - 1);
    const index = Math.round((e.nativeEvent.locationX - PAD_X) / step);
    setSelected(Math.max(0, Math.min(points.length - 1, index)));
  };

  const point = points[selected] ?? points[points.length - 1];
  const previous = points[selected - 1];
  const change = point && previous ? point.rate - previous.rate : 0;
  const first = points[0];
  const last = points[points.length - 1];
  const tipLeft = point ? Math.max(4, Math.min(width - TIP_WIDTH - 8, x(selected) - TIP_WIDTH / 2)) : 0;
  const tipTop = point ? (y(point.rate) > height / 2 ? PAD_TOP : height - 96) : 0;

  return (
    <View>
      <View
        onLayout={onLayout}
        style={{ height }}
        onStartShouldSetResponder={() => true}
        onMoveShouldSetResponder={() => true}
        onResponderGrant={onTouch}
        onResponderMove={onTouch}
        accessible
        accessibilityLabel={`Rate chart for ${points.length} days. Lowest ${formatRate(min)}, highest ${formatRate(max)}. Selected ${point ? `${dashDate(point.day)}, ${formatRate(point.rate)}` : ''}.`}
      >
        {width > 0 ? (
          <Svg width={width} height={height}>
            <Defs>
              <LinearGradient id="rateFill" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor="#FFE9A8" stopOpacity={0.9} />
                <Stop offset="1" stopColor="#FFF8E1" stopOpacity={0.5} />
              </LinearGradient>
            </Defs>
            <Path d={area} fill="url(#rateFill)" />
            <Path d={line} stroke={LINE} strokeWidth={2} fill="none" strokeLinejoin="round" />
            {point ? (
              <>
                <Line
                  x1={x(selected)}
                  x2={x(selected)}
                  y1={0}
                  y2={height}
                  stroke={LINE}
                  strokeWidth={1.5}
                  strokeDasharray="5 4"
                />
                <Circle cx={x(selected)} cy={y(point.rate)} r={5} fill={LINE} stroke={colors.surface} strokeWidth={2} />
              </>
            ) : null}
          </Svg>
        ) : null}
        {point && width > 0 ? (
          <Raised radius={10} offset={2} style={[styles.tip, { left: tipLeft, top: tipTop }]} contentStyle={styles.tipInner}>
            <AppText variant="small">{dashDate(point.day)}</AppText>
            <View style={styles.tipRow}>
              <AppText variant="smallStrong">{formatINR(point.rate)}</AppText>
              {change !== 0 ? (
                <View style={styles.tipChange}>
                  <Ionicons
                    name={change > 0 ? 'caret-up' : 'caret-down'}
                    size={12}
                    color={change > 0 ? colors.success : colors.danger}
                  />
                  <AppText variant="label" color={change > 0 ? colors.success : colors.danger}>
                    {formatINR(Math.abs(change))}
                  </AppText>
                </View>
              ) : null}
            </View>
          </Raised>
        ) : null}
      </View>
      <View style={styles.axis}>
        <AppText variant="label">{first ? formatDayMonth(first.day) : ''}</AppText>
        <AppText variant="label">{last ? formatDayMonth(last.day) : ''}</AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  tip: { position: 'absolute', width: TIP_WIDTH },
  tipInner: { paddingHorizontal: space.md, paddingVertical: space.sm, gap: 2 },
  tipRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  tipChange: { flexDirection: 'row', alignItems: 'center' },
  axis: { flexDirection: 'row', justifyContent: 'space-between', marginTop: space.xs, paddingHorizontal: space.xl },
});
