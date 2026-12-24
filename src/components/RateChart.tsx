import { useEffect, useState } from 'react';
import { StyleSheet, View, type GestureResponderEvent, type LayoutChangeEvent } from 'react-native';
import Svg, { Circle, Line, Path } from 'react-native-svg';

import { colors, space } from '@/config/theme';
import { formatDate, formatDayMonth } from '@/lib/dates';
import { formatRate } from '@/lib/format';
import type { RatePoint } from '@/lib/types';

import { AppText } from './AppText';

const PAD_X = 10;
const PAD_TOP = 14;
const PAD_BOTTOM = 14;

/**
 * 30-day line chart. Tap or drag on the chart to read a day's rate.
 * Flat colours only: no gradients.
 */
export function RateChart({ points, height = 190 }: { points: RatePoint[]; height?: number }) {
  const [width, setWidth] = useState(0);
  const [selected, setSelected] = useState(points.length - 1);

  // Show today again when the purity changes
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
  const area = `${line} L${x(points.length - 1).toFixed(1)} ${height - PAD_BOTTOM} L${x(0).toFixed(1)} ${height - PAD_BOTTOM} Z`;

  const onLayout = (e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width);
  const onTouch = (e: GestureResponderEvent) => {
    if (width === 0) return;
    const step = plotW / Math.max(1, points.length - 1);
    const index = Math.round((e.nativeEvent.locationX - PAD_X) / step);
    setSelected(Math.max(0, Math.min(points.length - 1, index)));
  };

  const point = points[selected] ?? points[points.length - 1];
  const first = points[0];
  const last = points[points.length - 1];

  return (
    <View>
      <View style={styles.readout} accessibilityLiveRegion="polite">
        <AppText variant="number">{point ? formatRate(point.rate) : ''}</AppText>
        <AppText variant="small">
          {point ? (selected === points.length - 1 ? `Today, ${formatDate(point.day)}` : formatDate(point.day)) : ''}
        </AppText>
      </View>
      <View
        onLayout={onLayout}
        style={{ height }}
        onStartShouldSetResponder={() => true}
        onMoveShouldSetResponder={() => true}
        onResponderGrant={onTouch}
        onResponderMove={onTouch}
        accessible
        accessibilityLabel={`Rate chart for the last ${points.length} days. Lowest ${formatRate(min)}, highest ${formatRate(max)}.`}
      >
        {width > 0 ? (
          <Svg width={width} height={height}>
            {[0, 0.5, 1].map((f) => (
              <Line
                key={f}
                x1={PAD_X}
                x2={width - PAD_X}
                y1={PAD_TOP + f * plotH}
                y2={PAD_TOP + f * plotH}
                stroke={colors.border}
                strokeWidth={1}
                strokeDasharray="4 4"
              />
            ))}
            <Path d={area} fill={colors.accentSoft} />
            <Path d={line} stroke={colors.primary} strokeWidth={2.5} fill="none" strokeLinejoin="round" />
            {point ? (
              <>
                <Line
                  x1={x(selected)}
                  x2={x(selected)}
                  y1={PAD_TOP}
                  y2={height - PAD_BOTTOM}
                  stroke={colors.accent}
                  strokeWidth={1.5}
                />
                <Circle cx={x(selected)} cy={y(point.rate)} r={6} fill={colors.accent} stroke={colors.surface} strokeWidth={2.5} />
              </>
            ) : null}
          </Svg>
        ) : null}
      </View>
      <View style={styles.axis}>
        <AppText variant="small">{first ? formatDayMonth(first.day) : ''}</AppText>
        <AppText variant="small">{last ? formatDayMonth(last.day) : ''}</AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  readout: { marginBottom: space.sm, gap: 2 },
  axis: { flexDirection: 'row', justifyContent: 'space-between', marginTop: space.xs },
});
