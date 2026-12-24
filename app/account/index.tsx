import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { confirmAction } from '@/components/dialogs';
import { LoginGate } from '@/components/LoginGate';
import { Avatar } from '@/components/Misc';
import { MenuCard } from '@/components/Rows';
import { Screen } from '@/components/Screen';
import { colors, space } from '@/config/theme';
import { initials } from '@/lib/format';
import { deleteAccount, documentLabel, hasIdentityDocument, useProfile } from '@/services/profile';
import type { DocumentType } from '@/lib/types';

/** My Profile: personal details, address, identification and nominee */
export default function MyProfile() {
  const profile = useProfile();
  const docs = (Object.keys(profile.documents) as DocumentType[]).filter((t) => profile.documents[t]);

  const onDelete = async () => {
    const ok = await confirmAction({
      title: 'Delete account?',
      message: 'In the demo this clears all data on this phone and starts again from the beginning.',
      confirmLabel: 'Delete',
      destructive: true,
    });
    if (!ok) return;
    await deleteAccount();
    router.replace('/');
  };

  return (
    <LoginGate title="Profile">
      <Screen title="Profile" titleRight={<Avatar initials={initials(profile.name)} size={48} />}>
        <View style={styles.cards}>
          <MenuCard
            icon="chatbubble-outline"
            title="Personal Details"
            subtitle={profile.name}
            onPress={() => router.push('/account/details')}
          />
          <MenuCard
            icon="person-add-outline"
            title="My Address"
            subtitle={
              profile.address.line1
                ? `${profile.address.line2 || profile.address.line1}, ${profile.address.city}`
                : 'Not added yet'
            }
            onPress={() => router.push('/account/address')}
          />
          <MenuCard
            icon="id-card-outline"
            title="Identification"
            subtitle={hasIdentityDocument(profile) ? docs.map(documentLabel).join(', ') + ' added' : 'No document added'}
            onPress={() => router.push('/account/identification')}
          />
          <MenuCard
            icon="people-outline"
            title="Nominee"
            subtitle={`${profile.nominee.name} · ${profile.nominee.relation}`}
            onPress={() => router.push('/account/nominee')}
          />
        </View>
        <View style={styles.spacer} />
        <AppText variant="bodyStrong" color={colors.primary} style={styles.delete} onPress={onDelete} accessibilityRole="button">
          Delete Account
        </AppText>
      </Screen>
    </LoginGate>
  );
}

const styles = StyleSheet.create({
  cards: { gap: space.lg },
  spacer: { flex: 1, minHeight: space.xxxl },
  delete: { textDecorationLine: 'underline', alignSelf: 'flex-start', paddingVertical: space.md },
});
