import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText } from '@/components/AppText';
import { CountBadge } from '@/components/Badges';
import { BrandLogo } from '@/components/BrandLogo';
import { Card } from '@/components/Card';
import { DividerLabel, GoldBars, LaunchPromo, LoginBar, SchemesBanner, StoryCircle } from '@/components/HomeParts';
import { IconButton } from '@/components/Inputs';
import { goToLogin, openLink } from '@/components/navigation';
import { ProductCard } from '@/components/ProductCard';
import { SectionHeader } from '@/components/Rows';
import { MyPlanCard, TrendingCard } from '@/components/SchemeCards';
import { brand } from '@/config/brand';
import { colors, fonts, space } from '@/config/theme';
import { formatDate, formatTime, todayKey } from '@/lib/dates';
import { firstName, formatINR } from '@/lib/format';
import { useIsLoggedIn } from '@/services/auth';
import { getLaunchPromo, markLaunchPromoShown, shouldShowLaunchPromo, useOffers } from '@/services/content';
import { useUnreadCount } from '@/services/notifications';
import { PRODUCT_CATEGORIES, useFeaturedProducts } from '@/services/products';
import { useProfile } from '@/services/profile';
import { useRates } from '@/services/rates';
import { useMyEnrolments } from '@/services/schemes';

/** Drawing used inside each collection circle */
const STORY_ART: Record<string, number> = { Rings: 1, Necklaces: 0, Earrings: 0, Bangles: 2, Chains: 1, Coins: 0 };

export default function Home() {
  const { width } = useWindowDimensions();
  const loggedIn = useIsLoggedIn();
  const profile = useProfile();
  const rates = useRates();
  const enrolments = useMyEnrolments();
  const offers = useOffers();
  const featured = useFeaturedProducts();
  const unread = useUnreadCount();
  const today = todayKey();
  const active = loggedIn ? enrolments.filter((e) => !e.isMatured) : [];
  const trendWidth = Math.min(380, width - space.xl * 2 - 24);
  const small = width < 350;

  const promo = getLaunchPromo();
  const [promoVisible, setPromoVisible] = useState(false);
  useEffect(() => {
    // Shown once per launch, a moment after Home appears
    if (!shouldShowLaunchPromo()) return;
    const t = setTimeout(() => {
      markLaunchPromoShown();
      setPromoVisible(true);
    }, 600);
    return () => clearTimeout(t);
  }, []);

  const greetingName = loggedIn ? firstName(profile.name) || 'there' : `${brand.shortName} customer`;

  return (
    <SafeAreaView style={styles.root} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <BrandLogo size={40} />
          <AppText
            variant="subheading"
            style={[styles.greeting, small ? styles.greetingSmall : null]}
            numberOfLines={1}
            adjustsFontSizeToFit
            maxFontSizeMultiplier={1.1}
          >
            Hi, {greetingName}
          </AppText>
          {loggedIn ? (
            <IconButton
              icon="notifications-outline"
              label={unread > 0 ? `Notifications, ${unread} unread` : 'Notifications'}
              onPress={() => router.push('/notifications')}
              badge={<CountBadge count={unread} />}
            />
          ) : null}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Language"
            onPress={() => router.push('/account/language')}
            hitSlop={6}
            style={styles.translate}
          >
            <MaterialCommunityIcons name="translate" size={26} color={colors.ink} />
          </Pressable>
        </View>

        <Card
          onPress={() => router.push('/rates')}
          accessibilityLabel="Gold rate. Open rate chart."
          contentStyle={styles.rateCard}
        >
          <View style={styles.rateText}>
            <AppText variant="subheading" maxFontSizeMultiplier={1.1}>
              Gold Rate
            </AppText>
            <View style={styles.rateRow}>
              <RatePair rate={rates.today['22K']} purity="22K" small={small} />
              <View style={[styles.rateDivider, small ? styles.rateDividerSmall : null]} />
              <RatePair rate={rates.today['18K']} purity="18K" small={small} />
            </View>
            <AppText
              variant="label"
              style={[styles.updated, small ? styles.updatedSmall : null]}
              numberOfLines={1}
              adjustsFontSizeToFit
              maxFontSizeMultiplier={1.1}
            >
              {small ? 'Updated' : 'Updated at'} {formatTime(rates.updatedAt)}
              {small ? ', ' : ' on '}
              {formatDate(rates.updatedAt)}
            </AppText>
          </View>
          <GoldBars size={small ? 36 : 52} />
        </Card>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.stories}
          style={styles.storiesWrap}
        >
          {PRODUCT_CATEGORIES.map((c) => (
            <StoryCircle
              key={c}
              category={c}
              variant={STORY_ART[c] ?? 0}
              label={c}
              onPress={() => router.push({ pathname: '/story/[category]', params: { category: c } })}
            />
          ))}
        </ScrollView>

        <SchemesBanner onPress={() => router.push('/plans')} />

        {active.length > 0 ? (
          <>
            <SectionHeader title="My Plans" action="See all" onAction={() => router.push('/my-plans')} />
            <View style={styles.list}>
              {active.map((view) => (
                <MyPlanCard
                  key={view.enrolment.id}
                  view={view}
                  today={today}
                  onOpen={() => router.push({ pathname: '/my-scheme/[id]', params: { id: view.enrolment.id } })}
                  onPay={() => router.push({ pathname: '/pay', params: { enrolmentId: view.enrolment.id } })}
                />
              ))}
            </View>
          </>
        ) : null}

        <DividerLabel label="Trending" />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          snapToInterval={trendWidth + space.md}
          decelerationRate="fast"
          contentContainerStyle={styles.trending}
          style={styles.bleed}
        >
          {offers.map((offer) => (
            <TrendingCard key={offer.id} offer={offer} width={trendWidth} onPress={() => openLink(offer.link)} />
          ))}
        </ScrollView>

        <SectionHeader title="Featured designs" action="View all" onAction={() => router.push('/shop')} />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.trending}
          style={styles.bleed}
        >
          {featured.map((p) => (
            <ProductCard
              key={p.id}
              product={p}
              width={168}
              onPress={() => router.push({ pathname: '/product/[id]', params: { id: p.id } })}
            />
          ))}
        </ScrollView>
      </ScrollView>

      {!loggedIn ? <LoginBar onLogin={() => goToLogin()} /> : null}

      <LaunchPromo
        visible={promoVisible}
        eyebrow={promo.eyebrow}
        title={promo.title}
        body={promo.body}
        cta={promo.cta}
        onClose={() => setPromoVisible(false)}
        onCta={() => {
          setPromoVisible(false);
          openLink(promo.link);
        }}
      />
    </SafeAreaView>
  );
}

/** "₹12,000 (22K)", kept on one line */
function RatePair({ rate, purity, small }: { rate: number; purity: string; small: boolean }) {
  return (
    <AppText style={[styles.rate, small ? styles.rateSmall : null]} numberOfLines={1} maxFontSizeMultiplier={1.05}>
      {formatINR(rate)}
      <AppText variant="label" color={colors.text} maxFontSizeMultiplier={1.05} style={small ? styles.puritySmall : null}>
        {` (${purity})`}
      </AppText>
    </AppText>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  rateText: { flex: 1, gap: 2 },
  content: { paddingHorizontal: space.xl, paddingBottom: space.xxxl },
  header: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.md },
  greeting: { flex: 1, fontSize: 18 },
  translate: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  rateCard: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingHorizontal: space.lg, paddingVertical: space.md },
  rateRow: { flexDirection: 'row', alignItems: 'center' },
  rate: { fontFamily: fonts.bold, fontSize: 17, lineHeight: 24, color: colors.primary },
  rateSmall: { fontSize: 14 },
  puritySmall: { fontSize: 12 },
  greetingSmall: { fontSize: 16 },
  rateDividerSmall: { marginHorizontal: 6 },
  updatedSmall: { fontSize: 12 },
  rateDivider: { width: 1, height: 16, backgroundColor: colors.border, marginHorizontal: 10 },
  updated: { fontFamily: fonts.body },
  storiesWrap: { marginHorizontal: -space.xl, marginTop: space.lg, marginBottom: space.md },
  stories: { paddingHorizontal: space.lg, gap: space.xs },
  list: { gap: space.md },
  bleed: { marginHorizontal: -space.xl },
  trending: { paddingHorizontal: space.xl, gap: space.md, paddingBottom: space.xs },
});
