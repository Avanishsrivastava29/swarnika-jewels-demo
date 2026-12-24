import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { StatusPill } from '@/components/Badges';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { confirmAction } from '@/components/dialogs';
import { EmptyState } from '@/components/Illustrations';
import { Screen } from '@/components/Screen';
import { colors, space } from '@/config/theme';
import { formatDate, formatWeekday } from '@/lib/dates';
import { cancelBooking, useBookings, type BookingView } from '@/services/visits';

export default function Bookings() {
  const bookings = useBookings();

  if (bookings.length === 0) {
    return (
      <Screen title="Store visits">
        <EmptyState
          icon="calendar-outline"
          title="No store visits yet"
          body="Book a time to see jewellery at a showroom near you."
          action="Book a store visit"
          onAction={() => router.push('/visit')}
        />
      </Screen>
    );
  }

  return (
    <Screen
      title="Store visits"
      footer={<Button title="Book another visit" variant="secondary" icon="add" onPress={() => router.push('/visit')} />}
    >
      <View style={styles.list}>
        {bookings.map((b) => (
          <BookingCard key={b.id} booking={b} />
        ))}
      </View>
    </Screen>
  );
}

function BookingCard({ booking }: { booking: BookingView }) {
  const upcoming = booking.status === 'confirmed' && !booking.isPast;
  const onCancel = async () => {
    const ok = await confirmAction({
      title: 'Cancel this visit?',
      message: `${formatDate(booking.day)} at ${booking.slot}, ${booking.store?.name ?? ''}.`,
      confirmLabel: 'Cancel visit',
      destructive: true,
    });
    if (ok) await cancelBooking(booking.id);
  };
  return (
    <Card accentTop={upcoming}>
      <View style={styles.head}>
        <View style={styles.flex}>
          <AppText variant="subheading">
            {formatWeekday(booking.day)}, {formatDate(booking.day)}
          </AppText>
          <AppText variant="bodyStrong" color={colors.primary}>
            {booking.slot}
          </AppText>
        </View>
        {booking.status === 'cancelled' ? (
          <StatusPill label="Cancelled" tone="neutral" />
        ) : booking.isPast ? (
          <StatusPill label="Completed" tone="neutral" />
        ) : (
          <StatusPill label="Confirmed" tone="success" />
        )}
      </View>
      <AppText variant="body" style={styles.gapTop}>
        {booking.store ? `${booking.store.name}, ${booking.store.city}` : ''}
      </AppText>
      {booking.store ? <AppText variant="small">{booking.store.address}</AppText> : null}
      {booking.productName ? <AppText variant="small">To see: {booking.productName}</AppText> : null}
      <AppText variant="small">Ref {booking.reference}</AppText>
      {upcoming ? <Button title="Cancel visit" variant="danger" compact onPress={onCancel} style={styles.gapTopLarge} /> : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  list: { gap: space.md },
  head: { flexDirection: 'row', alignItems: 'flex-start', gap: space.md },
  gapTop: { marginTop: space.sm },
  gapTopLarge: { marginTop: space.md },
});
