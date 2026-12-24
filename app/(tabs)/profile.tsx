import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { StatusPill } from '@/components/Badges';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { confirmAction } from '@/components/dialogs';
import { Avatar, TabHeader } from '@/components/Misc';
import { Divider, ListRow, RowGroup } from '@/components/Rows';
import { Screen } from '@/components/Screen';
import { brand } from '@/config/brand';
import { colors, space } from '@/config/theme';
import { formatMobile, initials } from '@/lib/format';
import { logout } from '@/services/auth';
import { resetDemoData } from '@/services/demo';
import { useUnreadCount } from '@/services/notifications';
import { useWishlist } from '@/services/products';
import { useProfile } from '@/services/profile';
import { useBookings, useStoreLocations } from '@/services/visits';

export default function Profile() {
  const profile = useProfile();
  const wishlist = useWishlist();
  const bookings = useBookings();
  const unread = useUnreadCount();
  const stores = useStoreLocations();
  const upcoming = bookings.filter((b) => b.status === 'confirmed' && !b.isPast).length;

  const onLogout = async () => {
    const ok = await confirmAction({
      title: 'Log out?',
      message: 'Your savings and data stay safe on this phone. Log in again with your mobile number.',
      confirmLabel: 'Log out',
    });
    if (!ok) return;
    await logout();
    router.replace('/login');
  };

  const onReset = async () => {
    const ok = await confirmAction({
      title: 'Reset demo data?',
      message: 'This restores the starting data: Priya’s scheme, rates, wishlist and notifications. Payments and bookings made in the demo are removed.',
      confirmLabel: 'Reset',
      destructive: true,
    });
    if (!ok) return;
    await resetDemoData();
    router.replace('/');
  };

  return (
    <Screen edges={['top', 'left', 'right']}>
      <TabHeader title="Profile" />

      <Card onPress={() => router.push('/account/details')} accessibilityLabel="Edit personal details">
        <View style={styles.person}>
          <Avatar initials={initials(profile.name)} />
          <View style={styles.flex}>
            <AppText variant="heading">{profile.name}</AppText>
            <AppText variant="body" color={colors.textMuted}>
              {formatMobile(profile.mobile)}
            </AppText>
            <AppText variant="small">{profile.city}</AppText>
          </View>
        </View>
      </Card>

      <Label text="Account" />
      <RowGroup>
        <ListRow icon="person-outline" title="Personal details" subtitle="Name, city and email" onPress={() => router.push('/account/details')} />
        <Divider inset={68} />
        <ListRow
          icon="shield-checkmark-outline"
          title="KYC status"
          onPress={() => router.push('/account/kyc')}
          right={
            profile.kyc.status === 'verified' ? <StatusPill label="Verified" tone="success" /> : <StatusPill label="Pending" tone="warning" />
          }
        />
        <Divider inset={68} />
        <ListRow
          icon="people-outline"
          title="Nominee"
          subtitle={`${profile.nominee.name} · ${profile.nominee.relation}`}
          onPress={() => router.push('/account/nominee')}
        />
      </RowGroup>

      <Label text="Activity" />
      <RowGroup>
        <ListRow icon="heart-outline" title="Wishlist" value={String(wishlist.length)} onPress={() => router.push('/account/wishlist')} />
        <Divider inset={68} />
        <ListRow
          icon="calendar-outline"
          title="Store visits"
          value={upcoming > 0 ? `${upcoming} upcoming` : undefined}
          onPress={() => router.push('/account/bookings')}
        />
        <Divider inset={68} />
        <ListRow
          icon="notifications-outline"
          title="Notifications"
          value={unread > 0 ? `${unread} new` : undefined}
          onPress={() => router.push('/notifications')}
        />
      </RowGroup>

      <Label text="Help" />
      <RowGroup>
        <ListRow icon="storefront-outline" title="Our showrooms" value={String(stores.length)} onPress={() => router.push('/account/stores')} />
        <Divider inset={68} />
        <ListRow icon="help-circle-outline" title="FAQs" onPress={() => router.push('/account/faqs')} />
        <Divider inset={68} />
        <ListRow icon="document-text-outline" title="Terms and conditions" onPress={() => router.push('/account/terms')} />
      </RowGroup>

      <Label text="For the jeweller" />
      <Card tone="soft">
        <AppText variant="subheading">See the shop owner’s side</AppText>
        <AppText variant="small" style={styles.gapTop}>
          Totals, today’s gold rate, customer list and cash payments. Changes show up in the customer app at once.
        </AppText>
        <Button title="View as jeweller" icon="storefront-outline" onPress={() => router.push('/admin')} style={styles.gapTopLarge} />
      </Card>

      <Label text="Demo" />
      <RowGroup>
        <ListRow icon="refresh-outline" title="Reset demo data" subtitle="Restore the starting data" danger onPress={onReset} showChevron={false} />
        <Divider inset={68} />
        <ListRow icon="log-out-outline" title="Log out" onPress={onLogout} showChevron={false} />
      </RowGroup>

      <AppText variant="small" align="center" style={styles.version}>
        {brand.name} · demo app · version 1.0
      </AppText>
    </Screen>
  );
}

function Label({ text }: { text: string }) {
  return (
    <AppText variant="label" style={styles.label} accessibilityRole="header">
      {text}
    </AppText>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  person: { flexDirection: 'row', alignItems: 'center', gap: space.lg },
  label: { marginTop: space.xl, marginBottom: space.sm, marginLeft: space.xs },
  gapTop: { marginTop: space.xs },
  gapTopLarge: { marginTop: space.lg },
  version: { marginTop: space.xxl },
});
