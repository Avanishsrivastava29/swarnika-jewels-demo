import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Chip } from '@/components/Chip';
import { showMessage } from '@/components/dialogs';
import { requireLogin } from '@/components/navigation';
import { Raised } from '@/components/Raised';
import { MenuCard } from '@/components/Rows';
import { PlanCard } from '@/components/SchemeCards';
import { Screen } from '@/components/Screen';
import { colors, radius, space } from '@/config/theme';
import { useIsLoggedIn } from '@/services/auth';
import { openWhatsApp, schemeEnquiryMessage } from '@/services/contact';
import { useProfile } from '@/services/profile';
import { useMyEnrolments, useSchemes } from '@/services/schemes';
import { useStoreLocations } from '@/services/visits';

/** Our Plans: every savings plan. Browsing is open to all; joining asks for login. */
export default function Plans() {
  const schemes = useSchemes();
  const loggedIn = useIsLoggedIn();
  const profile = useProfile();
  const mine = useMyEnrolments();
  const stores = useStoreLocations();
  const cities = Array.from(new Set(stores.map((s) => s.city)));
  const [city, setCity] = useState(cities.includes(profile.city) ? profile.city : (cities[0] ?? ''));
  const [choosing, setChoosing] = useState(false);
  const activeCount = mine.filter((m) => !m.isMatured).length;

  const join = async (id: string, kind: 'monthly' | 'booking', name: string) => {
    if (kind === 'booking') {
      const ok = await openWhatsApp(schemeEnquiryMessage(name));
      if (!ok) showMessage('WhatsApp is not available', `Please call or visit our ${city} showroom to book gold.`);
      return;
    }
    const path = `/join/${id}`;
    if (requireLogin(path)) router.push({ pathname: '/join/[id]', params: { id } });
  };

  return (
    <Screen
      title="Our Plans"
      titleRight={
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`City: ${city}. Change city`}
          onPress={() => setChoosing((c) => !c)}
        >
          {({ pressed }) => (
            <Raised radius={radius.md} pressed={pressed} contentStyle={styles.cityChip}>
              <Ionicons name="location-outline" size={18} color={colors.text} />
              <AppText variant="bodyStrong">{city}</AppText>
            </Raised>
          )}
        </Pressable>
      }
    >
      {choosing ? (
        <View style={styles.cities}>
          {cities.map((c) => (
            <Chip
              key={c}
              label={c}
              selected={c === city}
              onPress={() => {
                setCity(c);
                setChoosing(false);
              }}
            />
          ))}
        </View>
      ) : null}

      {loggedIn && mine.length > 0 ? (
        <View style={styles.mine}>
          <MenuCard
            icon="albums-outline"
            title="My Plans"
            subtitle={`${activeCount} active · tap to pay or see your passbook`}
            onPress={() => router.push('/my-plans')}
          />
        </View>
      ) : null}

      <View style={styles.list}>
        {schemes.map((s) => (
          <PlanCard
            key={s.id}
            scheme={s}
            joinLabel={s.kind === 'booking' ? 'Enquire' : 'Join Plan'}
            onOpen={() => router.push({ pathname: '/scheme/[id]', params: { id: s.id } })}
            onJoin={() => join(s.id, s.kind, s.name)}
          />
        ))}
      </View>
      <AppText variant="small" align="center" style={styles.note}>
        Plans available at all {city} showrooms. Terms are set by the jeweller.
      </AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  cityChip: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: space.md, minHeight: 40 },
  cities: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, justifyContent: 'flex-end', marginBottom: space.lg },
  mine: { marginBottom: space.lg },
  list: { gap: space.xl },
  note: { marginTop: space.xl },
});
