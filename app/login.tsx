import { Stack, router, useLocalSearchParams } from 'expo-router';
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

/** Mobile number login. `next` is where to go after logging in (e.g. the plan being joined). */
export default function Login() {
  const { next } = useLocalSearchParams<{ next?: string }>();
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
      router.push({ pathname: '/otp', params: next ? { mobile, next } : { mobile } });
    } catch (e) {
      setError(e instanceof AuthError ? e.message : 'Could not send the code. Please try again.');
    } finally {
      setSending(false);
    }
  };

  const browse = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/home');
  };

  return (
    <>
      <Stack.Screen options={{ headerRight: () => <DemoBadge /> }} />
      <Screen
        footer={
          <>
            <Button title="Get OTP" onPress={submit} loading={sending} />
            <Button title="Continue browsing as guest" variant="ghost" compact onPress={browse} />
          </>
        }
      >
        <View style={styles.brand}>
          <BrandLogo size={72} />
          <AppText variant="display" align="center" style={styles.name}>
            {brand.name}
          </AppText>
          <AppText variant="body" color={colors.textMuted} align="center">
            {brand.tagline}
          </AppText>
        </View>

        <View style={styles.form}>
          <AppText variant="title" accessibilityRole="header">
            Login
          </AppText>
          <AppText variant="body" color={colors.textMuted}>
            {next ? 'Log in to continue. ' : ''}Join plans, pay instalments and keep every receipt.
          </AppText>
          <TextField
            label="Mobile number"
            required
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
    </>
  );
}

const styles = StyleSheet.create({
  brand: { alignItems: 'center', gap: space.sm, marginTop: space.md, marginBottom: space.xxl },
  name: { fontSize: 32, lineHeight: 38 },
  form: { gap: space.lg },
});
