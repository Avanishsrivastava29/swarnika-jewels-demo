import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { DemoBadge } from '@/components/Badges';
import { BrandLogo } from '@/components/BrandLogo';
import { Button } from '@/components/Button';
import { TextField } from '@/components/Inputs';
import { Note } from '@/components/Misc';
import { Screen } from '@/components/Screen';
import { brand } from '@/config/brand';
import { colors, space } from '@/config/theme';
import { digitsOnly, isValidIndianMobile } from '@/lib/validation';
import { AuthError, requestOtp } from '@/services/auth';

export default function Login() {
  const [mobile, setMobile] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  const submit = async () => {
    setError(null);
    if (!isValidIndianMobile(mobile)) {
      setError('Enter a 10-digit mobile number starting with 6, 7, 8 or 9.');
      return;
    }
    setSending(true);
    try {
      await requestOtp(mobile);
      router.push({ pathname: '/otp', params: { mobile } });
    } catch (e) {
      setError(e instanceof AuthError ? e.message : 'Could not send the code. Please try again.');
    } finally {
      setSending(false);
    }
  };

  return (
    <Screen
      edges={['top', 'bottom', 'left', 'right']}
      footer={<Button title="Get OTP" onPress={submit} loading={sending} icon="chatbox-ellipses-outline" />}
    >
      <View style={styles.top}>
        <DemoBadge />
      </View>
      <View style={styles.brand}>
        <BrandLogo size={76} />
        <AppText variant="display" align="center">
          {brand.name}
        </AppText>
        <AppText variant="body" color={colors.textMuted} align="center">
          {brand.tagline}
        </AppText>
      </View>

      <View style={styles.form}>
        <AppText variant="heading" accessibilityRole="header">
          Log in with your mobile number
        </AppText>
        <TextField
          label="Mobile number"
          prefix="+91"
          value={mobile}
          onChangeText={(t) => {
            setMobile(digitsOnly(t, 10));
            if (error) setError(null);
          }}
          keyboardType="number-pad"
          textContentType="telephoneNumber"
          autoComplete="tel"
          maxLength={10}
          placeholder="98765 43210"
          returnKeyType="done"
          onSubmitEditing={submit}
          error={error}
          hint="We will send you a 6-digit code by SMS."
        />
        <Note icon="flask-outline" tone="warning">
          Demo: any 10-digit number starting with 6, 7, 8 or 9 works. No SMS is sent.
        </Note>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { alignItems: 'flex-end' },
  brand: { alignItems: 'center', gap: space.sm, marginTop: space.lg, marginBottom: space.xxxl },
  form: { gap: space.lg },
});
