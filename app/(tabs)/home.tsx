import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';

import { AppText } from '@/components/AppText';
import { CountBadge } from '@/components/Badges';
import { BrandLogo } from '@/components/BrandLogo';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { showMessage } from '@/components/dialogs';
import { IconButton } from '@/components/Inputs';
import { openLink } from '@/components/navigation';
import { RateChange } from '@/components/Misc';
import { ProductCard } from '@/components/ProductCard';
import { SectionHeader } from '@/components/Rows';
import { ActiveSchemeCard, OfferCard } from '@/components/SchemeCards';
import { Screen } from '@/components/Screen';
import { colors, radius, space } from '@/config/theme';
import { useOffers } from '@/services/content';
import { formatTime, greeting, todayKey } from '@/lib/dates';
import { firstName, formatINR } from '@/lib/format';
import { callNumber } from '@/services/contact';
import { useUnreadCount } from '@/services/notifications';
import { useFeaturedProducts } from '@/services/products';
import { useProfile } from '@/services/profile';
import { PURITIES, purityLabel, useRates } from '@/services/rates';
import { useMyEnrolments } from '@/services/schemes';
import { useNearestStore } from '@/services/visits';

export default function Home() {
  const { width } = useWindowDimensions();
  const profile = useProfile();
  const rates = useRates();
  const enrolments = useMyEnrolments();
  const offers = useOffers();
  const active = enrolments.filter((e) => !e.isMatured);
  const featured = useFeaturedProducts();
  const store = useNearestStore();
  const unread = useUnreadCount();
  const today = todayKey();
  const offerWidth = Math.min(340, width * 0.84);

  return (
    <Screen edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <BrandLogo size={44} />
        <View style={styles.headerText}>
          <AppText variant="small">{greeting()},</AppText>
          <AppText variant="heading" numberOfLines={1}>
            {firstName(profile.name) || 'there'}
          </AppText>
        </View>
        <IconButton
          icon="notifications-outline"
          label={unread > 0 ? `Notifications, ${unread} unread` : 'Notifications'}
          onPress={() => router.push('/notifications')}
          badge={<CountBadge count={unread} />}
        />
      </View>

      <Card accentTop onPress={() => router.push('/rates')} accessibilityLabel="Today's gold rate. Open rate chart and calculator.">
        <View style={styles.rateHead}>
          <View style={styles.flex}>
            <AppText variant="subheading">Today’s gold rate</AppText>
            <AppText variant="small">Per gram, from the showroom</AppText>
          </View>
          <View style={styles.inlineLink}>
            <AppText variant="smallStrong" color={colors.primary}>
              Chart
            </AppText>
            <Ionicons name="chevron-forward" size={16} color={colors.primary} />
          </View>
        </View>
        <View style={styles.rateGrid}>
          {PURITIES.map((p) => (
            <View key={p} style={styles.rateCell}>
              <AppText variant="label">{purityLabel(p)}</AppText>
              <AppText variant="numberSmall">{formatINR(rates.today[p])}</AppText>
              <RateChange amount={rates.change[p].amount} />
            </View>
          ))}
        </View>
        <View style={styles.updated}>
          <Ionicons name="time-outline" size={16} color={colors.textMuted} />
          <AppText variant="small">Updated today, {formatTime(rates.updatedAt)} · change from yesterday</AppText>
        </View>
      </Card>

      <View style={styles.block}>
        {active.length > 0 ? (
          active.map((view) => (
            <ActiveSchemeCard
              key={view.enrolment.id}
              view={view}
              today={today}
              onOpen={() => router.push({ pathname: '/my-scheme/[id]', params: { id: view.enrolment.id } })}
              onPay={() => router.push({ pathname: '/pay', params: { enrolmentId: view.enrolment.id } })}
            />
          ))
        ) : (
          <Card tone="soft">
            <AppText variant="heading">Start saving in gold</AppText>
            <AppText variant="body" color={colors.textMuted} style={styles.gapTop}>
              Pay a little every month and buy jewellery later with no making charge, up to 12%.
            </AppText>
            <Button title="See schemes" onPress={() => router.navigate('/schemes')} style={styles.gapTop} />
          </Card>
        )}
      </View>

      <SectionHeader title="Offers" />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.carousel}
        style={styles.bleed}
        snapToInterval={offerWidth + space.md}
        decelerationRate="fast"
      >
        {offers.map((offer) => (
          <OfferCard key={offer.id} offer={offer} width={offerWidth} onPress={() => openLink(offer.link)} />
        ))}
      </ScrollView>

      <SectionHeader title="Featured jewellery" action="See all" onAction={() => router.navigate('/shop')} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.carousel} style={styles.bleed}>
        {featured.map((p) => (
          <ProductCard
            key={p.id}
            product={p}
            width={168}
            onPress={() => router.push({ pathname: '/product/[id]', params: { id: p.id } })}
          />
        ))}
      </ScrollView>

      <SectionHeader title="Your nearest showroom" action="All" onAction={() => router.push('/account/stores')} />
      <Card>
        <View style={styles.storeHead}>
          <View style={styles.storeIcon}>
            <Ionicons name="storefront-outline" size={22} color={colors.primary} />
          </View>
          <View style={styles.flex}>
            <AppText variant="subheading">{store.name}</AppText>
            <AppText variant="small">{store.city}</AppText>
          </View>
        </View>
        <AppText variant="body" style={styles.gapTop}>
          {store.address}
        </AppText>
        <AppText variant="small" style={styles.gapTopSmall}>
          {store.hours}
        </AppText>
        <View style={styles.storeActions}>
          <Button
            title="Call"
            variant="secondary"
            icon="call-outline"
            compact
            style={styles.callButton}
            onPress={async () => {
              const ok = await callNumber(store.phone);
              if (!ok) showMessage('Call the showroom', `${store.name}: ${store.phone} (demo number)`);
            }}
          />
          <Button
            title="Book a visit"
            icon="calendar-outline"
            compact
            style={styles.flex}
            onPress={() => router.push({ pathname: '/visit', params: { storeId: store.id } })}
          />
        </View>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  callButton: { flexShrink: 0, paddingHorizontal: 18 },
  header: { flexDirection: 'row', alignItems: 'center', gap: space.md, marginBottom: space.lg },
  headerText: { flex: 1 },
  rateHead: { flexDirection: 'row', alignItems: 'flex-start', gap: space.md },
  inlineLink: { flexDirection: 'row', alignItems: 'center', minHeight: 32 },
  rateGrid: { flexDirection: 'row', flexWrap: 'wrap', marginTop: space.md, rowGap: space.md },
  rateCell: { width: '50%', gap: 2, paddingRight: space.sm },
  updated: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: space.md,
    paddingTop: space.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  block: { marginTop: space.lg, gap: space.md },
  gapTop: { marginTop: space.sm },
  gapTopSmall: { marginTop: 2 },
  bleed: { marginHorizontal: -space.lg },
  carousel: { paddingHorizontal: space.lg, gap: space.md },
  storeHead: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  storeIcon: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  storeActions: { flexDirection: 'row', gap: space.sm, marginTop: space.lg },
});
