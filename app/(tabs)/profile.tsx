import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import type { ComponentProps, ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { CountBadge } from '@/components/Badges';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { confirmAction, showMessage } from '@/components/dialogs';
import { goToLogin } from '@/components/navigation';
import { Raised } from '@/components/Raised';
import { Divider, ListRow, RowGroup } from '@/components/Rows';
import { Screen } from '@/components/Screen';
import { brand } from '@/config/brand';
import { colors, space } from '@/config/theme';
import { firstName } from '@/lib/format';
import { logout, useIsLoggedIn } from '@/services/auth';
import { resetDemoData } from '@/services/demo';
import { useUnreadCount } from '@/services/notifications';
import { useProfile } from '@/services/profile';
import { useActiveVoucherCount } from '@/services/vouchers';

type IconName = ComponentProps<typeof Ionicons>['name'];

const SOCIAL_ICONS: Record<string, { icon: IconName; color: string }> = {
  facebook: { icon: 'logo-facebook', color: '#1877F2' },
  instagram: { icon: 'logo-instagram', color: '#C13584' },
  youtube: { icon: 'logo-youtube', color: '#E62117' },
};

/** Profile tab. Guests see a login prompt and the public pages; customers also see their account. */
export default function Profile() {
  const loggedIn = useIsLoggedIn();
  const profile = useProfile();
  const unread = useUnreadCount();
  const vouchers = useActiveVoucherCount();

  const onReset = async () => {
    const ok = await confirmAction({
      title: 'Reset demo data?',
      message: 'This restores the starting data: Priya’s scheme with 6 instalments paid, the original rates and no bookings.',
      confirmLabel: 'Reset',
      destructive: true,
    });
    if (!ok) return;
    await resetDemoData();
    router.replace('/');
  };

  const onLogout = async () => {
    const ok = await confirmAction({
      title: 'Sign out?',
      message: 'Your plans stay saved. You can keep browsing as a guest.',
      confirmLabel: 'Sign out',
    });
    if (!ok) return;
    await logout();
  };

  const row = (icon: IconName, title: string, onPress: () => void, extra?: { subtitle?: string; right?: ReactNode }) => (
    <ListRow icon={icon} title={title} subtitle={extra?.subtitle} right={extra?.right} onPress={onPress} />
  );

  return (
    <Screen edges={['top', 'left', 'right']} wash background="transparent">
      <AppText variant="title" style={styles.hello} accessibilityRole="header">
        Hi, {loggedIn ? firstName(profile.name) || 'there' : 'Guest'}
      </AppText>

      {!loggedIn ? (
        <Card style={styles.loginCard} contentStyle={styles.loginInner}>
          <AppText variant="subheading">Log in to see your plans</AppText>
          <AppText variant="small" color={colors.text}>
            Join a savings plan, pay instalments and keep every receipt in one place.
          </AppText>
          <Button title="Login" onPress={() => goToLogin()} compact style={styles.loginButton} />
        </Card>
      ) : null}

      <RowGroup>
        {loggedIn ? (
          <>
            {row('person-circle-outline', 'My Profile', () => router.push('/account'))}
            <Divider />
            {row('albums-outline', 'My Plans', () => router.push('/my-plans'))}
            <Divider />
            {row('receipt-outline', 'Payment history', () => router.push('/passbook'))}
            <Divider />
            {row('ticket-outline', 'Vouchers', () => router.push('/account/vouchers'), {
              right:
                vouchers > 0 ? (
                  <AppText variant="smallStrong" color={colors.primary}>
                    {vouchers} active
                  </AppText>
                ) : undefined,
            })}
            <Divider />
            {row('notifications-outline', 'Notifications', () => router.push('/notifications'), {
              right:
                unread > 0 ? (
                  <View style={styles.badgeWrap}>
                    <CountBadge count={unread} />
                  </View>
                ) : undefined,
            })}
            <Divider />
          </>
        ) : null}
        {row('heart-outline', 'Wishlist', () => router.push('/account/wishlist'))}
        <Divider />
        {row('calendar-outline', 'Store visits', () => router.push('/account/bookings'))}
        <Divider />
        {row('document-text-outline', 'Terms and Policies', () => router.push('/account/terms'))}
        <Divider />
        {row('information-circle-outline', `About ${brand.name}`, () => router.push('/account/about'))}
        <Divider />
        {row('language-outline', 'Language', () => router.push('/account/language'), { subtitle: 'English' })}
        {loggedIn ? (
          <>
            <Divider />
            <ListRow icon="log-out-outline" title="Sign Out" onPress={onLogout} />
          </>
        ) : null}
      </RowGroup>

      <View style={styles.social}>
        {brand.social.map((s) => {
          const look = SOCIAL_ICONS[s.id] ?? { icon: 'globe-outline' as IconName, color: colors.text };
          return (
            <Pressable
              key={s.id}
              accessibilityRole="button"
              accessibilityLabel={s.label}
              onPress={() => showMessage(s.label, `In the real app this opens ${brand.name} on ${s.label}.`)}
              style={styles.socialItem}
            >
              {({ pressed }) => (
                <>
                  <Raised radius={10} offset={2.5} pressed={pressed} contentStyle={styles.socialIcon}>
                    <Ionicons name={look.icon} size={22} color={look.color} />
                  </Raised>
                  <AppText variant="small">{s.label}</AppText>
                </>
              )}
            </Pressable>
          );
        })}
      </View>
      <View style={styles.rate}>
        <Button
          title="Rate This App"
          variant="secondary"
          small
          onPress={() => showMessage('Rate this app', 'In the real app this opens the App Store or Google Play rating page.')}
        />
      </View>

      <AppText variant="label" color={colors.text} style={styles.demoTitle}>
        FOR THE DEMO
      </AppText>
      <RowGroup>
        <ListRow
          icon="storefront-outline"
          title="View as jeweller"
          subtitle="Totals, rate updates, cash payments"
          onPress={() => router.push('/admin')}
        />
        <Divider />
        <ListRow
          icon="refresh-outline"
          title="Reset demo data"
          subtitle="Start the demo again from the beginning"
          danger
          onPress={onReset}
          showChevron={false}
        />
      </RowGroup>

      <AppText variant="small" align="center" style={styles.version}>
        {brand.name} · demo app · version 1.0
      </AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hello: { marginTop: space.md, marginBottom: space.lg },
  loginCard: { marginBottom: space.lg },
  loginInner: { gap: space.sm },
  loginButton: { alignSelf: 'flex-start', marginTop: space.xs },
  badgeWrap: { width: 28, height: 28 },
  social: { flexDirection: 'row', justifyContent: 'center', gap: space.xxl, marginTop: space.xxl },
  socialItem: { alignItems: 'center', gap: space.sm },
  socialIcon: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  rate: { alignItems: 'center', marginTop: space.xl },
  demoTitle: { marginTop: space.xxl, marginBottom: space.xs, letterSpacing: 1 },
  version: { marginTop: space.xl },
});
