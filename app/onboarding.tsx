import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Platform,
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

import { AppText } from '@/components/AppText';
import { BrandLogo } from '@/components/BrandLogo';
import { Button } from '@/components/Button';
import { OnboardingArt } from '@/components/Illustrations';
import { Photo } from '@/components/Photo';
import { Raised } from '@/components/Raised';
import { brand } from '@/config/brand';
import { colors, radius, space } from '@/config/theme';
import { completeOnboarding } from '@/services/auth';
import { getBannerPhoto } from '@/services/media';
import { getOnboardingSlides } from '@/services/content';

const ONBOARDING_SLIDES = getOnboardingSlides();

/** Logo, then three short slides. Shown only on first launch. */
export default function Onboarding() {
  const [phase, setPhase] = useState<'logo' | 'slides'>('logo');
  const fade = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fade, { toValue: 1, duration: 700, useNativeDriver: Platform.OS !== 'web' }).start();
    const timer = setTimeout(() => setPhase('slides'), 1800);
    return () => clearTimeout(timer);
  }, [fade]);

  if (phase === 'logo') {
    return (
      <Pressable style={styles.logoRoot} onPress={() => setPhase('slides')} accessibilityLabel="Continue">
        <Animated.View style={[styles.logoInner, { opacity: fade }]}>
          <BrandLogo size={112} onDark />
          <AppText variant="display" color={colors.textOnPrimary} align="center" style={styles.logoName}>
            {brand.name}
          </AppText>
          <View style={styles.rule} />
          <AppText variant="body" color={colors.accentOnPrimary} align="center">
            {brand.tagline}
          </AppText>
        </Animated.View>
      </Pressable>
    );
  }
  return <Slides />;
}

function Slides() {
  const { width, height } = useWindowDimensions();
  const [index, setIndex] = useState(0);
  const scroller = useRef<ScrollViewInstance>(null);
  const last = ONBOARDING_SLIDES.length - 1;
  const artSize = Math.min(240, width * 0.62, height * 0.3);

  const finish = () => {
    completeOnboarding();
    router.replace('/home');
  };

  const goTo = (i: number) => {
    scroller.current?.scrollTo({ x: i * width, animated: true });
    setIndex(i);
  };

  const onScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    setIndex(Math.round(e.nativeEvent.contentOffset.x / width));
  };

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <View style={styles.topBar}>
        <BrandLogo size={36} />
        <Pressable accessibilityRole="button" accessibilityLabel="Skip" onPress={finish} hitSlop={12} style={styles.skip}>
          <AppText variant="bodyStrong" color={colors.primary}>
            Skip
          </AppText>
        </Pressable>
      </View>

      <ScrollView
        ref={scroller}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={onScrollEnd}
        style={styles.pager}
      >
        {ONBOARDING_SLIDES.map((slide) => (
          <View key={slide.key} style={[styles.slide, { width }]}>
            <Raised radius={radius.xl} style={{ width: artSize * 1.15 + 3 }} contentStyle={{ height: artSize * 1.15 }}>
              <Photo source={getBannerPhoto(`onboarding-${slide.key}`)} style={{ flex: 1 }}>
                <View style={styles.artFallback}>
                  <OnboardingArt kind={slide.key} size={artSize} />
                </View>
              </Photo>
            </Raised>
            <View style={styles.slideText}>
              <AppText variant="title" align="center" accessibilityRole="header">
                {slide.title}
              </AppText>
              <AppText variant="body" color={colors.textMuted} align="center">
                {slide.body}
              </AppText>
            </View>
          </View>
        ))}
      </ScrollView>

      <View style={styles.footer}>
        <View style={styles.dots} accessibilityLabel={`Slide ${index + 1} of ${last + 1}`}>
          {ONBOARDING_SLIDES.map((s, i) => (
            <View key={s.key} style={[styles.dot, i === index ? styles.dotActive : null]} />
          ))}
        </View>
        <Button title={index === last ? 'Get started' : 'Next'} onPress={() => (index === last ? finish() : goTo(index + 1))} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  logoRoot: { flex: 1, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', padding: space.xxl },
  logoInner: { alignItems: 'center', gap: space.md },
  logoName: { marginTop: space.lg },
  rule: { width: 48, height: 2, backgroundColor: colors.accent, marginVertical: space.xs },
  root: { flex: 1, backgroundColor: colors.background },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: space.lg,
    paddingTop: space.sm,
  },
  skip: { minHeight: 48, minWidth: 64, alignItems: 'flex-end', justifyContent: 'center' },
  pager: { flex: 1 },
  artFallback: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface },
  slide: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: space.xxl, gap: space.xxl },
  slideText: { gap: space.md, maxWidth: 420 },
  footer: { paddingHorizontal: space.lg, paddingBottom: space.lg, gap: space.xl },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: space.sm },
  dot: { width: 8, height: 8, borderRadius: radius.pill, backgroundColor: colors.border },
  dotActive: { width: 28, backgroundColor: colors.primary },
});
