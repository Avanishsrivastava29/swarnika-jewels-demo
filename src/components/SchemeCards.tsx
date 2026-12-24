import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';

import { colors, radius, space } from '@/config/theme';
import { formatDayMonth, relativeDay } from '@/lib/dates';
import { formatGrams, formatINR } from '@/lib/format';
import type { Offer } from '@/lib/types';
import type { EnrolmentView } from '@/services/schemes';

import { AppText } from './AppText';
import { StatusPill } from './Badges';
import { Button } from './Button';
import { ProductArt } from './ProductArt';
import { ProgressBar, ProgressRing } from './Progress';

/** Maroon card for an active scheme on Home: paid, grams, next due date and Pay now */
export function ActiveSchemeCard({
  view,
  today,
  onOpen,
  onPay,
}: {
  view: EnrolmentView;
  today: string;
  onOpen: () => void;
  onPay: () => void;
}) {
  const { totals, next, instalments } = view;
  const overdue = next ? next.dueDay < today : false;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${view.scheme.name}. ${totals.paidCount} of ${instalments} instalments paid. Open my scheme.`}
      onPress={onOpen}
      style={({ pressed }) => [styles.active, pressed ? styles.pressed : null]}
    >
      <View style={styles.activeTop}>
        <View style={styles.flex}>
          <AppText variant="label" color={colors.accentOnPrimary}>
            My scheme
          </AppText>
          <AppText variant="heading" color={colors.textOnPrimary}>
            {view.scheme.name}
          </AppText>
          <AppText variant="small" color={colors.accentOnPrimary}>
            {view.enrolment.accountNo}
          </AppText>
        </View>
        <ProgressRing
          progress={totals.paidCount / instalments}
          size={76}
          strokeWidth={7}
          color={colors.accent}
          trackColor="rgba(251,247,240,0.18)"
        >
          <AppText variant="bodyStrong" color={colors.textOnPrimary} maxFontSizeMultiplier={1.1}>
            {totals.paidCount}/{instalments}
          </AppText>
        </ProgressRing>
      </View>

      <View style={styles.stats}>
        <View style={styles.stat}>
          <AppText variant="small" color={colors.accentOnPrimary}>
            Amount paid
          </AppText>
          <AppText variant="numberSmall" color={colors.textOnPrimary}>
            {formatINR(totals.totalPaid)}
          </AppText>
        </View>
        <View style={styles.stat}>
          <AppText variant="small" color={colors.accentOnPrimary}>
            Gold saved
          </AppText>
          <AppText variant="numberSmall" color={colors.textOnPrimary}>
            {formatGrams(totals.totalGrams)}
          </AppText>
        </View>
      </View>

      {next ? (
        <>
          <View style={styles.dueRow}>
            <Ionicons name="calendar-outline" size={18} color={colors.accentOnPrimary} />
            <AppText variant="body" color={colors.textOnPrimary} style={styles.flex}>
              Next due {formatDayMonth(next.dueDay)} ({relativeDay(next.dueDay, today)})
              {overdue ? ' · overdue' : ''}
            </AppText>
          </View>
          <Button title={`Pay ${formatINR(next.amount)} now`} variant="light" onPress={onPay} icon="arrow-forward-circle-outline" />
        </>
      ) : (
        <AppText variant="body" color={colors.textOnPrimary}>
          All instalments paid. Visit a showroom to buy your jewellery.
        </AppText>
      )}
    </Pressable>
  );
}

/** Compact card for the Schemes tab list */
export function EnrolmentRow({ view, today, onPress }: { view: EnrolmentView; today: string; onPress: () => void }) {
  const { totals, next, instalments } = view;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${view.scheme.name}, ${totals.paidCount} of ${instalments} paid`}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed ? styles.pressed : null]}
    >
      <View style={styles.rowTop}>
        <View style={styles.flex}>
          <AppText variant="subheading">{view.scheme.name}</AppText>
          <AppText variant="small">
            {view.enrolment.accountNo} · {formatINR(view.enrolment.monthlyAmount)} a month
          </AppText>
        </View>
        {view.isMatured ? <StatusPill label="Completed" tone="success" /> : <StatusPill label="Active" tone="primary" />}
      </View>
      <ProgressBar progress={totals.paidCount / instalments} />
      <View style={styles.rowBottom}>
        <AppText variant="smallStrong">
          {totals.paidCount} of {instalments} paid · {formatGrams(totals.totalGrams)}
        </AppText>
        {next ? (
          <AppText variant="small">
            Due {formatDayMonth(next.dueDay)} ({relativeDay(next.dueDay, today)})
          </AppText>
        ) : null}
      </View>
    </Pressable>
  );
}

/** Offer banner on Home */
export function OfferCard({ offer, width, onPress }: { offer: Offer; width: number; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${offer.title}. ${offer.body}. ${offer.cta}`}
      onPress={onPress}
      style={({ pressed }) => [styles.offer, { width }, pressed ? styles.pressed : null]}
    >
      <View style={styles.offerText}>
        <AppText variant="label" color={colors.primary}>
          {offer.eyebrow}
        </AppText>
        <AppText variant="heading">{offer.title}</AppText>
        <AppText variant="small" numberOfLines={3}>
          {offer.body}
        </AppText>
        <View style={styles.offerCta}>
          <AppText variant="smallStrong" color={colors.primary}>
            {offer.cta}
          </AppText>
          <Ionicons name="chevron-forward" size={16} color={colors.primary} />
        </View>
      </View>
      <View style={styles.offerArt}>
        {offer.motif === 'bangle' ? <ProductArt category="Bangles" variant={0} size={84} /> : null}
        {offer.motif === 'coins' ? <ProductArt category="Coins" variant={0} size={84} /> : null}
        {offer.motif === 'lotus' ? <ProductArt category="Rings" variant={0} size={84} /> : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  pressed: { opacity: 0.9 },
  active: { backgroundColor: colors.primary, borderRadius: radius.lg, padding: space.lg, gap: space.lg },
  activeTop: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  stats: {
    flexDirection: 'row',
    gap: space.md,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: 'rgba(230,198,142,0.35)',
    paddingVertical: space.md,
  },
  stat: { flex: 1, gap: 2 },
  dueRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  row: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: space.lg,
    gap: space.md,
  },
  rowTop: { flexDirection: 'row', alignItems: 'flex-start', gap: space.md },
  rowBottom: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: space.sm },
  offer: {
    flexDirection: 'row',
    backgroundColor: colors.accentSoft,
    borderRadius: radius.lg,
    padding: space.lg,
    gap: space.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  offerText: { flex: 1, gap: 4 },
  offerCta: { flexDirection: 'row', alignItems: 'center', gap: 2, marginTop: space.xs },
  offerArt: { justifyContent: 'center' },
});
