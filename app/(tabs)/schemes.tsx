import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { TabHeader } from '@/components/Misc';
import { KeyValue, SectionHeader } from '@/components/Rows';
import { EnrolmentRow } from '@/components/SchemeCards';
import { Screen } from '@/components/Screen';
import { colors, space } from '@/config/theme';
import { todayKey } from '@/lib/dates';
import { useMyEnrolments, useSchemes } from '@/services/schemes';

export default function Schemes() {
  const schemes = useSchemes();
  const mine = useMyEnrolments();
  const today = todayKey();

  return (
    <Screen edges={['top', 'left', 'right']}>
      <TabHeader title="Savings schemes" subtitle="Save a little every month, buy jewellery later." />

      {mine.length > 0 ? (
        <>
          <AppText variant="heading" style={styles.firstHeading} accessibilityRole="header">
            My schemes
          </AppText>
          <View style={styles.list}>
            {mine.map((view) => (
              <EnrolmentRow
                key={view.enrolment.id}
                view={view}
                today={today}
                onPress={() => router.push({ pathname: '/my-scheme/[id]', params: { id: view.enrolment.id } })}
              />
            ))}
          </View>
        </>
      ) : null}

      <SectionHeader title="Available schemes" />
      <View style={styles.list}>
        {schemes.map((scheme) => (
          <Card
            key={scheme.id}
            accentTop
            onPress={() => router.push({ pathname: '/scheme/[id]', params: { id: scheme.id } })}
            accessibilityLabel={`${scheme.name}. ${scheme.benefit}`}
          >
            <AppText variant="heading">{scheme.name}</AppText>
            <View style={styles.benefit}>
              <Ionicons name="sparkles-outline" size={18} color={colors.accent} style={styles.benefitIcon} />
              <AppText variant="bodyStrong" style={styles.flex}>
                {scheme.benefit}
              </AppText>
            </View>
            <KeyValue label="Instalment" value={scheme.instalmentLabel} />
            <KeyValue label="Duration" value={scheme.durationLabel} />
            <Button
              title="View details"
              variant="secondary"
              compact
              style={styles.button}
              onPress={() => router.push({ pathname: '/scheme/[id]', params: { id: scheme.id } })}
            />
          </Card>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  firstHeading: { marginBottom: space.md },
  list: { gap: space.md },
  benefit: { flexDirection: 'row', gap: space.sm, marginVertical: space.sm, alignItems: 'flex-start' },
  benefitIcon: { marginTop: 3 },
  button: { marginTop: space.md },
});
