import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { showMessage } from '@/components/dialogs';
import { TextField } from '@/components/Inputs';
import { Note } from '@/components/Misc';
import { Screen } from '@/components/Screen';
import { colors, hardEdge, radius, space } from '@/config/theme';
import { useIsLoggedIn } from '@/services/auth';
import { getProductName } from '@/services/products';
import { digitsOnly } from '@/lib/validation';
import { BookingError, bookVisit, getVisitDays, useNearestStore, useSlots, useStoreLocations } from '@/services/visits';

export default function BookVisit() {
  const params = useLocalSearchParams<{ storeId?: string; productId?: string }>();
  const stores = useStoreLocations();
  const nearest = useNearestStore();
  const days = useMemo(() => getVisitDays(), []);
  const [storeId, setStoreId] = useState(params.storeId ?? nearest.id);
  const [day, setDay] = useState(days[0]?.key ?? '');
  const [slot, setSlot] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [guestName, setGuestName] = useState('');
  const [guestMobile, setGuestMobile] = useState('');
  const [saving, setSaving] = useState(false);
  const loggedIn = useIsLoggedIn();
  const slots = useSlots(storeId, day);
  const productName = getProductName(params.productId);

  // A new store or day needs a new time
  useEffect(() => setSlot(null), [storeId, day]);

  const confirm = async () => {
    if (!slot) return;
    setSaving(true);
    try {
      const booking = await bookVisit({
        storeId,
        day,
        slot,
        productId: params.productId,
        note,
        guest: loggedIn ? undefined : { name: guestName, mobile: guestMobile },
      });
      router.replace({ pathname: '/visit/[id]', params: { id: booking.id } });
    } catch (e) {
      showMessage('Could not book', e instanceof BookingError ? e.message : 'Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen
      title="Book a store visit"
      footer={
        <Button
          title={slot ? `Confirm visit at ${slot}` : 'Choose a time'}
          onPress={confirm}
          disabled={!slot}
          loading={saving}
          icon="checkmark-circle-outline"
        />
      }
    >
      {productName ? (
        <View style={styles.product}>
          <Ionicons name="diamond-outline" size={18} color={colors.primary} />
          <AppText variant="smallStrong" style={styles.flex}>
            To see: {productName}
          </AppText>
        </View>
      ) : null}

      <AppText variant="heading" style={[styles.step, productName ? null : styles.firstStep]}>
        1. Choose a showroom
      </AppText>
      <View style={styles.list} accessibilityRole="radiogroup">
        {stores.map((s) => {
          const selected = s.id === storeId;
          return (
            <Pressable
              key={s.id}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              accessibilityLabel={`${s.name}, ${s.city}`}
              onPress={() => setStoreId(s.id)}
              style={[styles.store, selected ? styles.storeOn : null]}
            >
              <View style={styles.flex}>
                <AppText variant="bodyStrong">
                  {s.name}, {s.city}
                </AppText>
                <AppText variant="small">{s.address}</AppText>
                <AppText variant="small">{s.hours}</AppText>
              </View>
              <Ionicons
                name={selected ? 'radio-button-on' : 'radio-button-off'}
                size={24}
                color={selected ? colors.primary : colors.textMuted}
              />
            </Pressable>
          );
        })}
      </View>

      <AppText variant="heading" style={styles.step}>
        2. Choose a date
      </AppText>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.bleed} contentContainerStyle={styles.days}>
        {days.map((d) => {
          const selected = d.key === day;
          return (
            <Pressable
              key={d.key}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              accessibilityLabel={`${d.weekday} ${d.dayMonth}`}
              onPress={() => setDay(d.key)}
              style={[styles.day, selected ? styles.dayOn : null]}
            >
              <AppText variant="small" color={selected ? colors.accentOnPrimary : colors.textMuted}>
                {d.weekday}
              </AppText>
              <AppText variant="bodyStrong" color={selected ? colors.textOnPrimary : colors.text}>
                {d.dayMonth}
              </AppText>
            </Pressable>
          );
        })}
      </ScrollView>

      <AppText variant="heading" style={styles.step}>
        3. Choose a time
      </AppText>
      <View style={styles.slots}>
        {slots.map((s) => {
          const selected = s.slot === slot;
          const disabled = s.state !== 'open';
          return (
            <Pressable
              key={s.slot}
              accessibilityRole="button"
              accessibilityState={{ selected, disabled }}
              accessibilityLabel={`${s.slot}${s.state === 'full' ? ', full' : s.state === 'yours' ? ', already booked by you' : ''}`}
              disabled={disabled}
              onPress={() => setSlot(s.slot)}
              style={[styles.slot, selected ? styles.slotOn : null, disabled ? styles.slotOff : null]}
            >
              <AppText
                variant="bodyStrong"
                color={selected ? colors.textOnPrimary : disabled ? colors.textMuted : colors.text}
                align="center"
              >
                {s.slot}
              </AppText>
              {disabled ? (
                <AppText variant="small" align="center">
                  {s.state === 'full' ? 'Full' : 'Booked'}
                </AppText>
              ) : null}
            </Pressable>
          );
        })}
      </View>

      {!loggedIn ? (
        <View style={styles.guest}>
          <AppText variant="heading">4. Your details</AppText>
          <TextField
            label="Your name"
            required
            value={guestName}
            onChangeText={setGuestName}
            autoCapitalize="words"
            placeholder="Name for the booking"
          />
          <TextField
            label="Mobile number"
            required
            prefix="+91"
            value={guestMobile}
            onChangeText={(t) => setGuestMobile(digitsOnly(t, 10))}
            keyboardType="number-pad"
            placeholder="98765 43210"
            hint="The showroom calls this number if anything changes."
          />
        </View>
      ) : null}

      <View style={styles.noteField}>
        <TextField
          label="Anything we should keep ready? (optional)"
          value={note}
          onChangeText={setNote}
          placeholder="e.g. bridal sets under 40 g"
          maxLength={120}
        />
      </View>
      <View style={styles.noteField}>
        <Note icon="flask-outline" tone="warning">
          Demo: the booking is saved on this phone only. In the real app the showroom team would see it.
        </Note>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  guest: { gap: space.lg, marginTop: space.xl },
  product: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    backgroundColor: colors.accentSoft,
    padding: space.md,
    borderRadius: radius.md,
  },
  step: { marginTop: space.xl, marginBottom: space.md },
  firstStep: { marginTop: 0 },
  list: { gap: space.sm },
  store: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    padding: space.lg,
    borderRadius: radius.lg,
    ...hardEdge,
    backgroundColor: colors.surface,
  },
  storeOn: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
  bleed: { marginHorizontal: -space.xl },
  days: { paddingHorizontal: space.lg, gap: space.sm },
  day: {
    width: 76,
    minHeight: 72,
    borderRadius: radius.md,
    ...hardEdge,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: space.sm,
  },
  dayOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  slots: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  slot: {
    flexGrow: 1,
    flexBasis: '30%',
    minHeight: 56,
    borderRadius: radius.md,
    ...hardEdge,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: space.sm,
    paddingHorizontal: 4,
  },
  slotOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  slotOff: { backgroundColor: colors.surfaceAlt, borderColor: colors.surfaceAlt },
  noteField: { marginTop: space.lg },
});
