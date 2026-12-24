import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';

import { colors, fonts, radius, space } from '@/config/theme';
import { formatDayMonth, relativeDay } from '@/lib/dates';
import { formatGrams, formatINR } from '@/lib/format';
import type { Offer, Scheme } from '@/lib/types';
import { getBannerPhoto, getPlanPhoto } from '@/services/media';
import type { EnrolmentView } from '@/services/schemes';

import { AppText } from './AppText';
import { StatusPill } from './Badges';
import { Button } from './Button';
import { Photo } from './Photo';
import { ProductArt } from './ProductArt';
import { ProgressRing } from './Progress';
import { Raised } from './Raised';

/** Dark plan card for "Our Plans": serif name, jewellery drawing, Join Plan button and a short line */
export function PlanCard({
  scheme,
  onOpen,
  onJoin,
  joinLabel = 'Join Plan',
}: {
  scheme: Scheme;
  onOpen: () => void;
  onJoin: () => void;
  joinLabel?: string;
}) {
  const { appearance } = scheme;
  const photo = getPlanPhoto(scheme.id);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${scheme.name}. ${scheme.benefit}. Open plan details.`}
      onPress={onOpen}
    >
      {({ pressed }) => (
        <Raised background={appearance.background} pressed={pressed} contentStyle={styles.plan}>
          {photo ? (
            <Photo source={photo} style={StyleSheet.absoluteFill} shade={0.42} />
          ) : (
            <View style={styles.planArt}>
              <ProductArt category={appearance.art} variant={appearance.artVariant} size={132} />
            </View>
          )}
          <AppText style={styles.planName} color={colors.textOnPrimary} numberOfLines={2}>
            {scheme.name.toUpperCase()}
          </AppText>
          <View style={styles.planBottom}>
            <Button title={joinLabel} onPress={onJoin} compact />
            <AppText variant="smallStrong" color={colors.textOnPrimary} align="right" style={styles.planLine}>
              {scheme.cardLine}
            </AppText>
          </View>
        </Raised>
      )}
    </Pressable>
  );
}

/** White card for one of the customer's plans: progress, totals, next due date and Pay */
export function MyPlanCard({
  view,
  today,
  onOpen,
  onPay,
}: {
  view: EnrolmentView;
  today: string;
  onOpen: () => void;
  onPay?: () => void;
}) {
  const { totals, next, instalments } = view;
  const overdue = next ? next.dueDay < today : false;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${view.scheme.name}. ${totals.paidCount} of ${instalments} instalments paid. Open plan.`}
      onPress={onOpen}
    >
      {({ pressed }) => (
        <Raised pressed={pressed} contentStyle={styles.mine}>
          <View style={styles.mineTop}>
            <View style={styles.flex}>
              <AppText style={styles.mineName}>{view.scheme.name.toUpperCase()}</AppText>
              <AppText variant="small">
                {view.enrolment.accountNo} · {formatINR(view.enrolment.monthlyAmount)} a month
              </AppText>
              <View style={styles.pillRow}>
                {view.isMatured ? (
                  <StatusPill label="Matured" tone="success" />
                ) : overdue ? (
                  <StatusPill label="Overdue" tone="danger" />
                ) : (
                  <StatusPill label="Active" tone="primary" />
                )}
              </View>
            </View>
            <ProgressRing progress={totals.paidCount / instalments} size={68} strokeWidth={7} color={colors.primary}>
              <AppText variant="smallStrong" maxFontSizeMultiplier={1.1}>
                {totals.paidCount}/{instalments}
              </AppText>
            </ProgressRing>
          </View>
          <View style={styles.mineStats}>
            <View style={styles.flex}>
              <AppText variant="small">Amount paid</AppText>
              <AppText variant="numberSmall">{formatINR(totals.totalPaid)}</AppText>
            </View>
            <View style={styles.flex}>
              <AppText variant="small">Gold saved</AppText>
              <AppText variant="numberSmall" color={colors.primary}>
                {formatGrams(totals.totalGrams)}
              </AppText>
            </View>
          </View>
          {next ? (
            <View style={styles.mineDue}>
              <View style={styles.dueText}>
                <Ionicons name="calendar-outline" size={18} color={overdue ? colors.danger : colors.text} />
                <AppText variant="smallStrong" color={overdue ? colors.danger : colors.text} style={styles.flex}>
                  {overdue ? 'Was due' : 'Next due'} {formatDayMonth(next.dueDay)} ({relativeDay(next.dueDay, today)})
                </AppText>
              </View>
              {onPay ? <Button title={`Pay ${formatINR(next.amount)}`} onPress={onPay} compact /> : null}
            </View>
          ) : (
            <AppText variant="small" color={colors.text}>
              All instalments paid. Visit a showroom to buy your jewellery.
            </AppText>
          )}
        </Raised>
      )}
    </Pressable>
  );
}

const OFFER_BACKGROUNDS: Record<Offer['motif'], string> = {
  bangle: '#F6E3D3',
  coins: '#E7EEF7',
  lotus: '#F4DDE4',
};

/** Large promo banner for the "Trending" carousel on Home */
export function TrendingCard({ offer, width, onPress }: { offer: Offer; width: number; onPress: () => void }) {
  const photo = getBannerPhoto(offer.id);
  const art =
    offer.motif === 'bangle' ? (
      <ProductArt category="Bangles" variant={0} size={118} />
    ) : offer.motif === 'coins' ? (
      <ProductArt category="Coins" variant={1} size={118} />
    ) : (
      <ProductArt category="Necklaces" variant={0} size={118} />
    );
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${offer.title}. ${offer.body}. ${offer.cta}`}
      onPress={onPress}
      style={{ width }}
    >
      {({ pressed }) => (
        <Raised background={OFFER_BACKGROUNDS[offer.motif]} radius={radius.xl} pressed={pressed} contentStyle={styles.trend}>
          {photo ? <Photo source={photo} style={StyleSheet.absoluteFill} shade={0.52} /> : null}
          <View style={styles.trendText}>
            <AppText variant="label" color={photo ? colors.accentOnPrimary : colors.primary}>
              {offer.eyebrow.toUpperCase()}
            </AppText>
            <AppText style={styles.trendTitle} color={photo ? colors.textOnPrimary : colors.text}>
              {offer.title}
            </AppText>
            <AppText variant="small" color={photo ? colors.textOnPrimary : colors.text} numberOfLines={3}>
              {offer.body}
            </AppText>
            <View style={styles.trendCta}>
              <AppText variant="smallStrong" color={photo ? colors.textOnPrimary : colors.primary}>
                {offer.cta}
              </AppText>
              <Ionicons name="arrow-forward" size={16} color={photo ? colors.textOnPrimary : colors.primary} />
            </View>
          </View>
          {photo ? null : <View style={styles.trendArt}>{art}</View>}
        </Raised>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  plan: { minHeight: 150, padding: space.lg, justifyContent: 'space-between' },
  planArt: { position: 'absolute', right: -6, top: -10, opacity: 0.95 },
  planName: { fontFamily: fonts.serifSemi, fontSize: 28, lineHeight: 32, letterSpacing: 1, maxWidth: '62%' },
  planBottom: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: space.md,
    marginTop: space.xl,
  },
  planLine: { flexShrink: 1 },
  mine: { padding: space.lg, gap: space.md },
  mineTop: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  mineName: { fontFamily: fonts.serif, fontSize: 22, lineHeight: 26, letterSpacing: 0.6, color: colors.text },
  pillRow: { flexDirection: 'row', marginTop: space.xs },
  mineStats: { flexDirection: 'row', gap: space.md, paddingTop: space.md, borderTopWidth: 1, borderTopColor: colors.border },
  mineDue: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.md, flexWrap: 'wrap' },
  dueText: { flexDirection: 'row', alignItems: 'center', gap: space.sm, flexShrink: 1, flexGrow: 1, flexBasis: 150 },
  trend: { flexDirection: 'row', minHeight: 176, padding: space.lg, gap: space.sm },
  trendText: { flex: 1, gap: 4, justifyContent: 'center' },
  trendTitle: { fontFamily: fonts.serif, fontSize: 26, lineHeight: 29 },
  trendCta: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: space.xs },
  trendArt: { alignItems: 'center', justifyContent: 'center' },
});
