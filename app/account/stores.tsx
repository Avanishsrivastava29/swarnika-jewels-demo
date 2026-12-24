import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { showMessage } from '@/components/dialogs';
import { Note } from '@/components/Misc';
import { Screen } from '@/components/Screen';
import { brand } from '@/config/brand';
import { colors, space } from '@/config/theme';
import { callNumber } from '@/services/contact';
import { useStoreLocations } from '@/services/visits';

export default function Stores() {
  const stores = useStoreLocations();
  return (
    <Screen>
      <View style={styles.list}>
        {stores.map((s) => (
          <Card key={s.id} accentTop>
            <AppText variant="heading">{s.city}</AppText>
            <AppText variant="bodyStrong">{s.name}</AppText>
            <View style={styles.line}>
              <Ionicons name="location-outline" size={18} color={colors.accent} />
              <AppText variant="body" style={styles.flex}>
                {s.address}
              </AppText>
            </View>
            <View style={styles.line}>
              <Ionicons name="time-outline" size={18} color={colors.accent} />
              <AppText variant="body" style={styles.flex}>
                {s.hours}
              </AppText>
            </View>
            <View style={styles.line}>
              <Ionicons name="call-outline" size={18} color={colors.accent} />
              <AppText variant="body" style={styles.flex}>
                {s.phone} (demo number)
              </AppText>
            </View>
            <View style={styles.actions}>
              <Button
                title="Call"
                icon="call-outline"
                variant="secondary"
                compact
                style={styles.callButton}
                onPress={async () => {
                  const ok = await callNumber(s.phone);
                  if (!ok) showMessage('Call the showroom', `${s.name}: ${s.phone} (demo number)`);
                }}
              />
              <Button
                title="Book visit"
                icon="calendar-outline"
                compact
                style={styles.flex}
                onPress={() => router.push({ pathname: '/visit', params: { storeId: s.id } })}
              />
            </View>
          </Card>
        ))}
      </View>
      <View style={styles.note}>
        <Note>
          {brand.contact.address}. Customer care: {brand.contact.phone} · {brand.contact.email}
        </Note>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  callButton: { flexShrink: 0, paddingHorizontal: 18 },
  list: { gap: space.md },
  line: { flexDirection: 'row', gap: space.sm, alignItems: 'flex-start', marginTop: space.sm },
  actions: { flexDirection: 'row', gap: space.sm, marginTop: space.lg },
  note: { marginTop: space.lg },
});
