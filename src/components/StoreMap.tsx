import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle, Path, Rect, Text as SvgText } from 'react-native-svg';

import { colors, fonts } from '@/config/theme';
import type { StoreLocation } from '@/services/visits';

import { AppText } from './AppText';

/** Towns drawn for orientation (positions 0–1 across and down the map) */
const TOWNS = [
  { name: 'Rae Bareli', x: 0.5, y: 0.52 },
  { name: 'Sultanpur', x: 0.72, y: 0.4 },
  { name: 'Prayagraj', x: 0.55, y: 0.7 },
  { name: 'Jaunpur', x: 0.79, y: 0.6 },
  { name: 'Sitapur', x: 0.47, y: 0.14 },
  { name: 'Hardoi', x: 0.25, y: 0.2 },
];

/** Width of the tappable area around a pin and its city name */
const PIN_WIDTH = 96;

/** Map pin with a white edge, so it stands out on the dark map. The tip is at the bottom centre. */
function Pin({ size, selected }: { size: number; selected: boolean }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48">
      <Path
        d="M24 46 C24 46 8 30.5 8 18.5 A16 16 0 0 1 40 18.5 C40 30.5 24 46 24 46 Z"
        fill={selected ? colors.primary : '#FFFFFF'}
        stroke={selected ? '#FFFFFF' : colors.primary}
        strokeWidth={3}
        strokeLinejoin="round"
      />
      <Circle cx="24" cy="18.5" r="5.5" fill={selected ? colors.accentOnPrimary : colors.primary} />
    </Svg>
  );
}

/**
 * A drawn map of the showroom cities, so the Stores tab works offline and needs no map key.
 * Pins are real buttons laid over the drawing. Real version: react-native-maps.
 */
export function StoreMap({
  width,
  height,
  top = 0,
  bottom = height,
  stores,
  selectedId,
  onSelect,
}: {
  width: number;
  height: number;
  /** The drawing (and the pins) fit between these two heights, clear of titles and cards */
  top?: number;
  bottom?: number;
  stores: readonly StoreLocation[];
  selectedId: string;
  onSelect: (id: string) => void;
}) {
  const W = width;
  const H = height;
  const px = (x: number) => x * W;
  const py = (y: number) => top + y * (bottom - top);
  const byId = Object.fromEntries(stores.map((s) => [s.id, s]));
  const at = (id: string) => (byId[id] ? { x: px(byId[id]!.mapX), y: py(byId[id]!.mapY) } : { x: 0, y: 0 });
  const lko = at('lucknow');
  const knp = at('kanpur');
  const vns = at('varanasi');

  return (
    <View style={{ width: W, height: H }}>
      <Svg width={W} height={H}>
        <Rect x={0} y={0} width={W} height={H} fill="#1B2840" />
        {/* District shapes */}
        <Path
          d={`M0 ${py(0.08)} L${px(0.4)} ${py(0.02)} L${px(0.62)} ${py(0.22)} L${px(0.38)} ${py(0.32)} L0 ${py(0.28)} Z`}
          fill="#1F2E4A"
        />
        <Path
          d={`M${px(0.62)} ${py(0.22)} L${W} ${py(0.18)} L${W} ${py(0.5)} L${px(0.72)} ${py(0.55)} L${px(0.55)} ${py(0.4)} Z`}
          fill="#22324F"
        />
        <Path
          d={`M0 ${py(0.5)} L${px(0.3)} ${py(0.48)} L${px(0.46)} ${py(0.62)} L${px(0.3)} ${py(0.85)} L0 ${py(0.8)} Z`}
          fill="#1E2C47"
        />
        <Path d={`M${px(0.55)} ${py(0.78)} L${W} ${py(0.66)} L${W} ${H} L${px(0.5)} ${H} Z`} fill="#203050" />
        {/* Rivers: the Ganga in the south, the Gomti through Lucknow */}
        <Path
          d={`M0 ${py(0.36)} C${px(0.2)} ${py(0.46)} ${px(0.3)} ${py(0.52)} ${px(0.42)} ${py(0.6)} S${px(0.6)} ${py(0.76)} ${px(0.72)} ${py(0.78)} S${px(0.9)} ${py(0.7)} ${W} ${py(0.76)}`}
          stroke="#2F5D8C"
          strokeWidth={7}
          fill="none"
          strokeLinecap="round"
        />
        <Path
          d={`M${px(0.3)} ${py(0.05)} C${px(0.42)} ${py(0.18)} ${px(0.44)} ${py(0.28)} ${px(0.5)} ${py(0.33)} S${px(0.66)} ${py(0.42)} ${px(0.74)} ${py(0.52)} S${px(0.82)} ${py(0.66)} ${px(0.86)} ${py(0.7)}`}
          stroke="#2A5480"
          strokeWidth={3.5}
          fill="none"
          strokeLinecap="round"
        />
        {/* Minor roads */}
        {[
          `M0 ${py(0.15)} L${W} ${py(0.25)}`,
          `M${px(0.1)} ${py(0.95)} L${px(0.9)} ${py(0.1)}`,
          `M0 ${py(0.62)} L${W} ${py(0.55)}`,
          `M${px(0.2)} 0 L${px(0.4)} ${H}`,
          `M${px(0.65)} 0 L${px(0.62)} ${H}`,
        ].map((d) => (
          <Path key={d} d={d} stroke="#2C3B58" strokeWidth={1.5} fill="none" />
        ))}
        {/* Highways between the showroom cities */}
        <Path d={`M${knp.x} ${knp.y} L${lko.x} ${lko.y}`} stroke="#C7A54A" strokeWidth={2.4} strokeOpacity={0.85} fill="none" />
        <Path
          d={`M${lko.x} ${lko.y} Q${px(0.64)} ${py(0.46)} ${vns.x} ${vns.y}`}
          stroke="#C7A54A"
          strokeWidth={2.4}
          strokeOpacity={0.85}
          fill="none"
        />
        <Path
          d={`M${knp.x} ${knp.y} Q${px(0.42)} ${py(0.7)} ${vns.x} ${vns.y}`}
          stroke="#C7A54A"
          strokeWidth={2}
          strokeOpacity={0.6}
          fill="none"
        />
        {/* Town names */}
        {TOWNS.map((t) => (
          <SvgText key={t.name} x={px(t.x)} y={py(t.y)} fontSize={11} fontFamily={fonts.body} fill="#8E9DB9" textAnchor="middle">
            {t.name}
          </SvgText>
        ))}
      </Svg>

      {stores.map((s) => {
        const selected = s.id === selectedId;
        const size = selected ? 46 : 36;
        return (
          <Pressable
            key={s.id}
            accessibilityRole="button"
            accessibilityLabel={`${s.name}, ${s.city}`}
            accessibilityState={{ selected }}
            onPress={() => onSelect(s.id)}
            hitSlop={10}
            style={[styles.pin, { left: px(s.mapX) - PIN_WIDTH / 2, top: py(s.mapY) - size }]}
          >
            <Pin size={size} selected={selected} />
            <View style={[styles.cityTag, selected ? styles.cityTagOn : null]}>
              <AppText
                variant="smallStrong"
                color={selected ? colors.text : '#F2F5FA'}
                numberOfLines={1}
                maxFontSizeMultiplier={1.1}
              >
                {s.city}
              </AppText>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  pin: { position: 'absolute', width: PIN_WIDTH, alignItems: 'center' },
  cityTag: { marginTop: 1, paddingHorizontal: 8, paddingVertical: 1, borderRadius: 6 },
  cityTagOn: { backgroundColor: colors.surface },
});
