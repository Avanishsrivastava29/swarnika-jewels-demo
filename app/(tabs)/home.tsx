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
          <AppText variant="subheading" style={styles.greeting} numberOfLines={1}>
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
          <View style={styles.flex}>
            <AppText variant="subheading">Gold Rate</AppText>
            <View style={styles.rateRow}>
              <View style={styles.ratePair}>
                <AppText style={styles.rate}>{formatINR(rates.today['22K'])}</AppText>
                <AppText variant="smallStrong"> (22K)</AppText>
              </View>
              <View style={styles.rateDivider} />
              <View style={styles.ratePair}>
                <AppText style={styles.rate}>{formatINR(rates.today['18K'])}</AppText>
                <AppText variant="smallStrong"> (18K)</AppText>
              </View>
            </View>
            <AppText variant="small">
              Updated at {formatTime(rates.updatedAt)} on {formatDate(rates.updatedAt)}
            </AppText>
          </View>
          <GoldBars size={54} />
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

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1, gap: 4 },
  content: { paddingHorizontal: space.xl, paddingBottom: space.xxxl },
  header: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.md },
  greeting: { flex: 1, fontSize: 18 },
  translate: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  rateCard: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.md },
  rateRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', rowGap: 2 },
  ratePair: { flexDirection: 'row', alignItems: 'baseline' },
  rate: { fontFamily: fonts.bold, fontSize: 18, lineHeight: 24, color: colors.primary },
  rateDivider: { width: 1, height: 16, backgroundColor: colors.border, marginHorizontal: space.sm },
  storiesWrap: { marginHorizontal: -space.xl, marginVertical: space.lg },
  stories: { paddingHorizontal: space.lg, gap: space.xs },
  list: { gap: space.md },
  bleed: { marginHorizontal: -space.xl },
  trending: { paddingHorizontal: space.xl, gap: space.md, paddingBottom: space.xs },
});
