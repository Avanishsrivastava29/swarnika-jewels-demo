import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Photo } from '@/components/Photo';
import { ProductArt } from '@/components/ProductArt';
import { productCaption } from '@/components/ProductCard';
import { colors, fonts, space } from '@/config/theme';
import { formatINR } from '@/lib/format';
import { getCollectionPhoto, getProductPhoto } from '@/services/media';
import { isProductCategory, useCollection } from '@/services/products';

const SLIDE_MS = 5000;

/** Background of each slide, in turn */
const SLIDE_COLOURS = ['#8DB6E8', '#E8C3B0', '#B9A3C9', '#9CC5B5'];

/** Full-screen story for one collection: one slide per design, tap left/right to move, hold to pause */
export default function Story() {
  const { category } = useLocalSearchParams<{ category: string }>();
  const { width } = useWindowDimensions();
  const valid = isProductCategory(category);
  const slides = useCollection(valid ? category : 'Rings');
  const [index, setIndex] = useState(0);
  const progress = useRef(new Animated.Value(0)).current;
  const paused = useRef(false);
  const elapsed = useRef(0);

  const close = useCallback(() => {
    if (router.canGoBack()) router.back();
    else router.replace('/home');
  }, []);

  const go = useCallback(
    (next: number) => {
      if (next < 0) {
        setIndex(0);
        progress.setValue(0);
        elapsed.current = 0;
        return;
      }
      if (next >= slides.length) {
        close();
        return;
      }
      elapsed.current = 0;
      progress.setValue(0);
      setIndex(next);
    },
    [slides.length, close, progress],
  );

  const run = useCallback(() => {
    const remaining = SLIDE_MS * (1 - elapsed.current);
    Animated.timing(progress, {
      toValue: 1,
      duration: remaining,
      easing: Easing.linear,
      useNativeDriver: false,
    }).start(({ finished }) => {
      if (finished && !paused.current) go(index + 1);
    });
  }, [go, index, progress]);

  // Runs only while the story is on top, so it can never close a screen opened over it
  useFocusEffect(
    useCallback(() => {
      paused.current = false;
      run();
      return () => {
        paused.current = true;
        progress.stopAnimation();
      };
    }, [run, progress]),
  );

  const pause = () => {
    paused.current = true;
    progress.stopAnimation((v) => {
      elapsed.current = v;
    });
  };
  const resume = () => {
    paused.current = false;
    run();
  };

  if (!valid || slides.length === 0) {
    return (
      <SafeAreaView style={styles.root}>
        <Pressable onPress={close} style={styles.closeOnly} accessibilityRole="button" accessibilityLabel="Close">
          <Ionicons name="close" size={32} color="#FFFFFF" />
        </Pressable>
      </SafeAreaView>
    );
  }

  const slide = slides[index]!;
  const photo = getProductPhoto(slide.id) ?? (index === 0 ? getCollectionPhoto(category) : undefined);
  const openDesign = () => {
    progress.stopAnimation();
    router.replace({ pathname: '/product/[id]', params: { id: slide.id } });
  };
  const seeAll = () => {
    progress.stopAnimation();
    router.replace({ pathname: '/shop', params: { category } });
  };

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <View style={styles.bars}>
        {slides.map((s, i) => (
          <View key={s.id} style={styles.barTrack}>
            {i < index ? <View style={[styles.barFill, { width: '100%' }]} /> : null}
            {i === index ? (
              <Animated.View
                style={[styles.barFill, { width: progress.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }]}
              />
            ) : null}
          </View>
        ))}
      </View>
      <View style={styles.top}>
        <View style={styles.avatar}>
          <Photo source={getCollectionPhoto(category)} style={StyleSheet.absoluteFill}>
            <ProductArt category={category} variant={0} size={30} />
          </Photo>
        </View>
        <AppText variant="bodyStrong" color="#FFFFFF" style={styles.flex}>
          {category}
          <AppText variant="small" color="rgba(255,255,255,0.8)">
            {`  ${index + 1}/${slides.length}`}
          </AppText>
        </AppText>
        <Pressable onPress={close} hitSlop={12} accessibilityRole="button" accessibilityLabel="Close story">
          <Ionicons name="close" size={32} color="#FFFFFF" />
        </Pressable>
      </View>

      <View style={[styles.slide, { backgroundColor: SLIDE_COLOURS[index % SLIDE_COLOURS.length] }]}>
        {photo ? (
          <Photo source={photo} style={StyleSheet.absoluteFill} shadeSide="bottom" accessibilityLabel={slide.name} />
        ) : null}
        <View style={styles.art}>
          {photo ? null : (
            <ProductArt
              category={slide.category}
              variant={slide.artVariant}
              size={Math.min(width * 0.82, 360)}
              silver={slide.purity === 'Silver'}
              caption={productCaption(slide)}
            />
          )}
        </View>
        <View style={styles.caption}>
          <AppText style={styles.slideName} color="#FFFFFF" align="center">
            {slide.name.toUpperCase()}
          </AppText>
          <AppText style={styles.slidePrice} color="#FFFFFF" align="center">
            {slide.purity} · {slide.netWeight} g · {formatINR(slide.price.total)}
          </AppText>
        </View>
        {/* Tap zones: left goes back, right goes forward; holding anywhere pauses */}
        <View style={styles.zones}>
          <Pressable
            style={styles.zone}
            onPress={() => go(index - 1)}
            onLongPress={pause}
            onPressOut={() => paused.current && resume()}
            delayLongPress={250}
            accessibilityRole="button"
            accessibilityLabel="Previous design"
          />
          <Pressable
            style={styles.zone}
            onPress={() => go(index + 1)}
            onLongPress={pause}
            onPressOut={() => paused.current && resume()}
            delayLongPress={250}
            accessibilityRole="button"
            accessibilityLabel="Next design"
          />
        </View>
      </View>

      <View style={styles.actions}>
        <Button title="View this design" variant="secondary" onPress={openDesign} style={styles.flex} compact />
        <Button title={`All ${category.toLowerCase()}`} onPress={seeAll} style={styles.flex} compact />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#000000' },
  flex: { flex: 1 },
  closeOnly: { alignSelf: 'flex-end', padding: space.lg },
  bars: { flexDirection: 'row', gap: 4, paddingHorizontal: space.md, paddingTop: space.sm },
  barTrack: { flex: 1, height: 3, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.35)', overflow: 'hidden' },
  barFill: { height: 3, backgroundColor: '#FFFFFF' },
  top: { flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingHorizontal: space.md, paddingVertical: space.md },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: colors.storyRing[1],
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  slide: { flex: 1, justifyContent: 'space-between' },
  art: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  caption: { paddingHorizontal: space.xl, paddingBottom: space.xl, gap: space.xs },
  slideName: { fontFamily: fonts.serifSemi, fontSize: 34, lineHeight: 38, letterSpacing: 1 },
  slidePrice: { fontFamily: fonts.medium, fontSize: 17, lineHeight: 24 },
  zones: { ...StyleSheet.absoluteFill, flexDirection: 'row' },
  zone: { flex: 1 },
  actions: { flexDirection: 'row', gap: space.md, padding: space.md },
});
