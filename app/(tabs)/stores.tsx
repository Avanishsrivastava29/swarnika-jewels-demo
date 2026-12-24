import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useRef, useState } from 'react';
import {
  Pressable,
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

/** Space between the title and the map, and between the map and the cards */
const MAP_GAP = 44;

/** Store Locations tab: drawn map with a pin per showroom and swipeable showroom cards */
export default function Stores() {
  const stores = useStoreLocations();
  const { width, height: windowHeight } = useWindowDimensions();
  const [height, setHeight] = useState(windowHeight - 70);
  // Measured, so the pins stay clear of the title and the cards on every phone and text size
  const [titleHeight, setTitleHeight] = useState(100);
  const [cardsHeight, setCardsHeight] = useState(240);
  const mapTop = titleHeight + MAP_GAP;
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
        top={mapTop}
        bottom={Math.max(mapTop + 130, height - cardsHeight - MAP_GAP)}
        stores={stores}
        selectedId={selectedId}
        onSelect={select}
      />

      <View style={[styles.topFade, { height: titleHeight + 36 }]}>
        <Svg width="100%" height="100%" preserveAspectRatio="none">
          <Defs>
            <LinearGradient id="fade" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor="#FFFFFF" stopOpacity={1} />
              <Stop offset="0.62" stopColor="#FFFFFF" stopOpacity={0.94} />
              <Stop offset="1" stopColor="#FFFFFF" stopOpacity={0} />
            </LinearGradient>
          </Defs>
          <Rect x="0" y="0" width="100%" height="100%" fill="url(#fade)" />
        </Svg>
      </View>
      <SafeAreaView edges={['top']} style={styles.titleWrap} onLayout={(e) => setTitleHeight(e.nativeEvent.layout.height)}>
        <AppText variant="title" accessibilityRole="header">
          Store Locations
        </AppText>
        <AppText variant="small" color={colors.text}>
          Tap a pin or swipe to choose a showroom
        </AppText>
      </SafeAreaView>

      <View style={styles.cardsWrap} onLayout={(e) => setCardsHeight(e.nativeEvent.layout.height)}>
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
              <View style={styles.cardTop}>
                <AppText variant="bodyStrong" color={colors.primary} style={styles.flex}>
                  {s.city}
                </AppText>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Book a visit to ${s.name}`}
                  onPress={() => router.push({ pathname: '/visit', params: { storeId: s.id } })}
                  hitSlop={8}
                  style={styles.bookLink}
                >
                  <AppText variant="smallStrong" color={colors.primary}>
                    Book a visit
                  </AppText>
                  <Ionicons name="chevron-forward" size={15} color={colors.primary} />
                </Pressable>
              </View>
              <AppText variant="small" color={colors.text}>
                {s.address}
              </AppText>
              <AppText variant="small">{s.hours}</AppText>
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
  topFade: { position: 'absolute', top: 0, left: 0, right: 0, pointerEvents: 'none' },
  titleWrap: { position: 'absolute', top: 0, left: 0, right: 0, paddingHorizontal: space.xl, paddingTop: space.lg },
  cardsWrap: { position: 'absolute', left: 0, right: 0, bottom: space.lg },
  cards: { paddingHorizontal: space.xl, gap: space.md },
  card: { padding: space.lg, gap: 4 },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: space.sm, marginBottom: 2 },
  bookLink: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  actions: { flexDirection: 'row', gap: space.md, marginTop: space.md },
});
