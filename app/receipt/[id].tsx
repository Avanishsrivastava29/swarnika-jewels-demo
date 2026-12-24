import { Stack, router, useLocalSearchParams } from 'expo-router';
import { Share, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { DemoBadge, StatusPill } from '@/components/Badges';
import { BrandLogo } from '@/components/BrandLogo';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { showMessage } from '@/components/dialogs';
import { EmptyState } from '@/components/Illustrations';
import { Divider, KeyValue } from '@/components/Rows';
import { LoginGate } from '@/components/LoginGate';
import { Screen } from '@/components/Screen';
import { brand } from '@/config/brand';
import { colors, space } from '@/config/theme';
import { formatDateTime } from '@/lib/dates';
import { formatGrams, formatINR, formatMobile, formatRate } from '@/lib/format';
import { methodLabel, receiptShareText, useReceipt } from '@/services/payments';

export default function ReceiptScreen() {
  return (
    <LoginGate title="Receipt">
      <Receipt />
    </LoginGate>
  );
}

function Receipt() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const receipt = useReceipt(id);

  if (!receipt) {
    return (
      <Screen>
        <EmptyState
          icon="receipt-outline"
          title="Receipt not found"
          body="This receipt is not available."
          action="Open passbook"
          onAction={() => router.navigate('/passbook')}
        />
      </Screen>
    );
  }

  const t = receipt.transaction;

  const share = async () => {
    try {
      await Share.share({ title: `${brand.name} receipt ${t.receiptNo}`, message: receiptShareText(receipt) });
    } catch {
      showMessage('Could not share', 'Sharing is not available on this device.');
    }
  };

  return (
    <Screen title="Receipt" footer={<Button title="Share receipt" icon="share-outline" onPress={share} />}>
      <Stack.Screen options={{ headerRight: () => <DemoBadge /> }} />
      <Card accentTop>
        <View style={styles.head}>
          <BrandLogo size={48} />
          <View style={styles.flex}>
            <AppText variant="heading">{brand.name}</AppText>
            <AppText variant="small">Payment receipt</AppText>
          </View>
          <StatusPill label="Paid" tone="success" />
        </View>

        <View style={styles.amount}>
          <AppText variant="label">Amount received</AppText>
          <AppText variant="number" color={colors.primary}>
            {formatINR(t.amount)}
          </AppText>
          <AppText variant="bodyStrong" color={colors.success}>
            {formatGrams(t.grams)} of 22K gold added
          </AppText>
        </View>

        <Divider />
        <View style={styles.block}>
          <KeyValue label="Receipt number" value={t.receiptNo} />
          <KeyValue label="Date and time" value={formatDateTime(t.paidAt)} />
          <KeyValue label="Customer" value={receipt.customerName} />
          {receipt.customerMobile ? <KeyValue label="Mobile" value={formatMobile(receipt.customerMobile)} /> : null}
        </View>
        <Divider />
        <View style={styles.block}>
          <KeyValue label="Scheme" value={receipt.scheme.name} />
          {receipt.enrolment ? <KeyValue label="Account number" value={receipt.enrolment.accountNo} /> : null}
          <KeyValue label="Instalment" value={`${t.instalmentNo} of ${receipt.instalments}`} />
          <KeyValue label="Paid by" value={methodLabel(t.method)} />
          <KeyValue label="Reference" value={t.reference} />
        </View>
        <Divider />
        <View style={styles.block}>
          <KeyValue label="22K rate on this date" value={formatRate(t.rate22k)} />
          <KeyValue label="Gold added" value={formatGrams(t.grams)} />
          <KeyValue label="Total gold saved" value={formatGrams(receipt.totalGramsAfter)} emphasis />
          <KeyValue label="Total paid so far" value={formatINR(receipt.totalPaidAfter)} />
        </View>
      </Card>
      <AppText variant="small" align="center" style={styles.footnote}>
        This is a demo receipt. No real payment was made.
      </AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  head: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  amount: { alignItems: 'center', gap: 2, paddingVertical: space.xl },
  block: { paddingVertical: space.sm },
  footnote: { marginTop: space.lg },
});
