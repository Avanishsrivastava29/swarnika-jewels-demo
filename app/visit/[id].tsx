import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { EmptyState } from '@/components/Illustrations';
import { Note } from '@/components/Misc';
import { KeyValue } from '@/components/Rows';
import { Screen } from '@/components/Screen';
import { colors, space } from '@/config/theme';
import { formatDate, formatWeekday } from '@/lib/dates';
import { useBooking } from '@/services/visits';

export default function VisitConfirmed() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const booking = useBooking(id);

  const home = () => {
    router.dismissAll();
    router.navigate('/home');
  };

  if (!booking) {
    return (
      <Screen>
        <EmptyState
          icon="calendar-outline"
          title="Booking not found"
          body="This booking is not available."
          action="Back to home"
          onAction={home}
        />
      </Screen>
    );
  }

  return (
    <Screen
      footer={
        <>
          <Button title="View my store visits" onPress={() => router.replace('/account/bookings')} />
          <Button title="Back to home" variant="secondary" onPress={home} />
        </>
      }
    >
      <View style={styles.head}>
        <View style={styles.icon}>
          <Ionicons name="calendar-clear" size={40} color={colors.success} />
        </View>
        <AppText variant="title" align="center">
          Your visit is booked
        </AppText>
        <AppText variant="body" color={colors.textMuted} align="center">
          We look forward to seeing you.
        </AppText>
      </View>
      <Card accentTop>
        <KeyValue label="Booking reference" value={booking.reference} />
        <KeyValue label="Date" value={`${formatWeekday(booking.day)}, ${formatDate(booking.day)}`} />
        <KeyValue label="Time" value={booking.slot} />
        <KeyValue label="Showroom" value={booking.store ? `${booking.store.name}, ${booking.store.city}` : ''} />
        {booking.store ? <AppText variant="small">{booking.store.address}</AppText> : null}
        {booking.productName ? <KeyValue label="To see" value={booking.productName} /> : null}
        {booking.note ? <KeyValue label="Your note" value={booking.note} /> : null}
      </Card>
      <View style={styles.note}>
        <Note>Please bring a photo ID. You can cancel this visit from Profile → Store visits.</Note>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  head: { alignItems: 'center', gap: space.sm, marginVertical: space.xl },
  icon: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: colors.successSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: space.sm,
  },
  note: { marginTop: space.lg },
});
