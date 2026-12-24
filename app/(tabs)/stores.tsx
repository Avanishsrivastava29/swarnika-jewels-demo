import { router } from 'expo-router';
import { useRef, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type ScrollViewInstance,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { showMessage } from '@/components/dialogs';
import { Raised } from '@/components/Raised';
import { StoreMap } from '@/components/StoreMap';
import { brand } from '@/config/brand';
import { colors, space } from '@/config/theme';
import { callNumber, openDirections } from '@/services/contact';
import { useStoreLocations } from '@/services/visits';

/** Space kept for the title above the map and the cards below it */
const MAP_TOP = 104;
const CARDS_HEIGHT = 232;

/** Store Locations tab: drawn map with a pin per showroom and swipeable showroom cards */
export default function Stores() {
  const stores = useStoreLocations();
  const { width, height: windowHeight } = useWindowDimensions();
  const [height, setHeight] = useState(windowHeight - 70);
  const [selectedId, setSelectedId] = useState(stores[0]?.id ?? '');
  const scroller = useRef<ScrollViewInstance>(null);
  const cardWidth = Math.min(340, width - 72);
  const step = cardWidth + space.md;

  const select = (id: string) => {
    setSelectedId(id);
    const i = stores.findIndex((s) => s.id === id);
    scroller.current?.scrollTo({ x: i * step, animated: true });
  };
  const onScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const i = Math.round(e.nativeEvent.contentOffset.x / step);
    const s = stores[Math.max(0, Math.min(stores.length - 1, i))];
    if (s) setSelectedId(s.id);
  };

  return (
    <View style={styles.root} onLayout={(e) => setHeight(e.nativeEvent.layout.height)}>
      <StoreMap
        width={width}
        height={height}
        top={MAP_TOP}
        bottom={Math.max(MAP_TOP + 150, height - CARDS_HEIGHT)}
        stores={stores}
        selectedId={selectedId}
        onSelect={select}
      />

      <View style={styles.topFade}>
        <Svg width="100%" height="100%" preserveAspectRatio="none">
          <Defs>
            <LinearGradient id="fade" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor="#FFFFFF" stopOpacity={1} />
              <Stop offset="0.55" stopColor="#FFFFFF" stopOpacity={0.85} />
              <Stop offset="1" stopColor="#FFFFFF" stopOpacity={0} />
            </LinearGradient>
          </Defs>
          <Rect x="0" y="0" width="100%" height="100%" fill="url(#fade)" />
        </Svg>
      </View>
      <SafeAreaView edges={['top']} style={styles.titleWrap}>
        <AppText variant="title" accessibilityRole="header">
          Store Locations
        </AppText>
        <AppText variant="small" color={colors.text}>
          {stores.length} showrooms · tap a pin or swipe the cards
        </AppText>
      </SafeAreaView>

      <View style={styles.cardsWrap}>
        <ScrollView
          ref={scroller}
          horizontal
          showsHorizontalScrollIndicator={false}
          snapToInterval={step}
          decelerationRate="fast"
          onMomentumScrollEnd={onScrollEnd}
          contentContainerStyle={styles.cards}
        >
          {stores.map((s) => (
            <Raised key={s.id} style={{ width: cardWidth }} contentStyle={styles.card}>
              <AppText variant="heading" numberOfLines={1}>
                {brand.name}
              </AppText>
              <AppText variant="bodyStrong" color={colors.primary}>
                {s.city} · {s.name}
              </AppText>
              <AppText variant="small" numberOfLines={2}>
                {s.address} · {s.hours.replace('Open daily, ', 'Daily ')}
              </AppText>
              <View style={styles.actions}>
                <Button
                  title="Call"
                  icon="call-outline"
                  variant="secondary"
                  small
                  style={styles.flex}
                  onPress={async () => {
                    const ok = await callNumber(s.phone);
                    if (!ok) showMessage('Call the showroom', `${s.name}: ${s.phone} (demo number)`);
                  }}
                />
                <Button
                  title="Directions"
                  icon="navigate-outline"
                  small
                  style={styles.flex}
                  onPress={async () => {
                    const ok = await openDirections(s);
                    if (!ok) showMessage('Directions', `${s.address}`);
                  }}
                />
              </View>
              <Button
                title="Book a store visit"
                variant="ghost"
                small
                icon="calendar-outline"
                onPress={() => router.push({ pathname: '/visit', params: { storeId: s.id } })}
              />
            </Raised>
          ))}
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#1B2840' },
  flex: { flex: 1 },
  topFade: { position: 'absolute', top: 0, left: 0, right: 0, height: 120, pointerEvents: 'none' },
  titleWrap: { position: 'absolute', top: 0, left: 0, right: 0, paddingHorizontal: space.xl, paddingTop: space.md },
  cardsWrap: { position: 'absolute', left: 0, right: 0, bottom: space.lg },
  cards: { paddingHorizontal: space.xl, gap: space.md },
  card: { padding: space.lg, gap: 4 },
  actions: { flexDirection: 'row', gap: space.md, marginTop: space.md },
});
