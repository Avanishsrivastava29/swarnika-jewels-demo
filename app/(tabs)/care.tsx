import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { showMessage } from '@/components/dialogs';
import { MenuCard } from '@/components/Rows';
import { Screen } from '@/components/Screen';
import { brand } from '@/config/brand';
import { colors, space } from '@/config/theme';
import { callNumber, openEmail, openWhatsApp } from '@/services/contact';

type IconName = ComponentProps<typeof Ionicons>['name'];

function ContactRow({ icon, text, label, onPress }: { icon: IconName; text: string; label: string; onPress?: () => void }) {
  const body = (
    <>
      <Ionicons name={icon} size={24} color={colors.primary} />
      <AppText variant="bodyStrong" style={styles.contactText}>
        {text}
      </AppText>
    </>
  );
  if (!onPress) {
    return (
      <View style={styles.contactRow} accessibilityLabel={`${label}: ${text}`}>
        {body}
      </View>
    );
  }
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label}: ${text}`}
      onPress={onPress}
      style={({ pressed }) => [styles.contactRow, pressed ? styles.pressed : null]}
    >
      {body}
    </Pressable>
  );
}

/** Customer Care tab: hours, phone, WhatsApp, email, and forms for suggestions and issues */
export default function Care() {
  const { contact } = brand;
  const whatsappDisplay = `+${contact.whatsapp.slice(0, 2)} ${contact.whatsapp.slice(2, 7)} ${contact.whatsapp.slice(7)}`;
  return (
    <Screen title="Customer Care" edges={['top', 'left', 'right']} wash background="transparent">
      <View style={styles.contacts}>
        <ContactRow icon="time-outline" label="Hours" text={contact.hours} />
        <View style={styles.divider} />
        <ContactRow
          icon="call-outline"
          label="Call"
          text={contact.phone}
          onPress={async () => {
            const ok = await callNumber(contact.phone);
            if (!ok) showMessage('Call customer care', `${contact.phone} (demo number)`);
          }}
        />
        <View style={styles.divider} />
        <ContactRow
          icon="logo-whatsapp"
          label="WhatsApp"
          text={whatsappDisplay}
          onPress={async () => {
            const ok = await openWhatsApp(`Hello ${brand.name}, I need some help.`);
            if (!ok) showMessage('WhatsApp is not available', `Message us at ${whatsappDisplay} (demo number).`);
          }}
        />
        <View style={styles.divider} />
        <ContactRow
          icon="mail-outline"
          label="Email"
          text={contact.email}
          onPress={async () => {
            const ok = await openEmail();
            if (!ok) showMessage('Email us', contact.email);
          }}
        />
      </View>

      <View style={styles.cards}>
        <MenuCard
          icon="chatbubble-ellipses-outline"
          title="Suggestions"
          onPress={() => router.push({ pathname: '/care/[kind]', params: { kind: 'suggestion' } })}
        />
        <MenuCard
          icon="person-add-outline"
          title="Issues/Assistance"
          onPress={() => router.push({ pathname: '/care/[kind]', params: { kind: 'issue' } })}
        />
        <MenuCard icon="help-circle-outline" title="FAQs" onPress={() => router.push('/account/faqs')} />
      </View>

      <AppText variant="small" align="center" style={styles.note}>
        Demo numbers. In the real app these reach the showroom’s care team.
      </AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  contacts: { marginTop: space.sm },
  contactRow: { flexDirection: 'row', alignItems: 'center', gap: space.lg, minHeight: 60, paddingVertical: space.md },
  contactText: { flex: 1, fontSize: 16 },
  pressed: { opacity: 0.6 },
  divider: { height: 1, backgroundColor: 'rgba(0,0,0,0.1)' },
  cards: { gap: space.lg, marginTop: space.xxl },
  note: { marginTop: space.xxl },
});
