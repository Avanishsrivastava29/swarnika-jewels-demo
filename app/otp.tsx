import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { DemoBadge } from '@/components/Badges';
import { Button } from '@/components/Button';
import { finishLogin } from '@/components/navigation';
import { OtpInput, type OtpInputHandle } from '@/components/OtpInput';
import { Screen } from '@/components/Screen';
import { colors, radius, space } from '@/config/theme';
import { formatMobile } from '@/lib/format';
import { otpSettings, requestOtp, verifyOtp } from '@/services/auth';

export default function Otp() {
  const { mobile = '', next } = useLocalSearchParams<{ mobile?: string; next?: string }>();
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [seconds, setSeconds] = useState<number>(otpSettings.resendSeconds);
  const [resent, setResent] = useState(false);
  const otpRef = useRef<OtpInputHandle>(null);

  useEffect(() => {
    if (seconds <= 0) return;
    const timer = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [seconds]);

  const verify = useCallback(
    async (value: string) => {
      if (value.length !== otpSettings.length) {
        setError(`Enter all ${otpSettings.length} digits.`);
        return;
      }
      setVerifying(true);
      setError(null);
      const result = await verifyOtp(mobile, value);
      setVerifying(false);
      if (!result.ok) {
        setError(result.message);
        otpRef.current?.focus();
        return;
      }
      if (result.needsProfile) router.replace({ pathname: '/setup', params: next ? { next } : {} });
      else finishLogin(next);
    },
    [mobile, next],
  );

  const onChange = (value: string) => {
    setCode(value);
    if (error) setError(null);
    if (value.length === otpSettings.length) void verify(value);
  };

  const resend = async () => {
    await requestOtp(mobile);
    setSeconds(otpSettings.resendSeconds);
    setResent(true);
    setCode('');
    setError(null);
  };

  const changeNumber = () => {
    if (router.canGoBack()) router.back();
    else router.replace({ pathname: '/login', params: next ? { next } : {} });
  };

  const timer = `0:${String(seconds).padStart(2, '0')}`;

  return (
    <>
      <Stack.Screen options={{ headerRight: () => <DemoBadge /> }} />
      <Screen footer={<Button title="Verify and continue" onPress={() => verify(code)} loading={verifying} />}>
        <View style={styles.heading}>
          <AppText variant="title" accessibilityRole="header">
            Enter the code
          </AppText>
          <AppText variant="body" color={colors.textMuted}>
            We sent a 6-digit code to {formatMobile(mobile)}.
          </AppText>
          <Pressable accessibilityRole="button" onPress={changeNumber} hitSlop={10} style={styles.link}>
            <AppText variant="bodyStrong" color={colors.primary} style={styles.underline}>
              Change number
            </AppText>
          </Pressable>
        </View>

        <OtpInput ref={otpRef} value={code} onChange={onChange} length={otpSettings.length} error={!!error} />

        {error ? (
          <AppText
            variant="smallStrong"
            color={colors.danger}
            align="center"
            style={styles.error}
            accessibilityLiveRegion="assertive"
          >
            {error}
          </AppText>
        ) : null}

        <View style={styles.hint}>
          <AppText variant="small" color={colors.warning} align="center">
            Demo code
          </AppText>
          <AppText variant="number" color={colors.warning} align="center" style={styles.hintCode}>
            {otpSettings.demoHint}
          </AppText>
          <AppText variant="small" color={colors.warning} align="center">
            No SMS is sent in the demo. Any other code shows an error.
          </AppText>
        </View>

        <View style={styles.resend}>
          {seconds > 0 ? (
            <AppText variant="body" color={colors.textMuted} align="center">
              {resent ? 'Code sent again. ' : ''}Resend code in {timer}
            </AppText>
          ) : (
            <Button title="Resend code" variant="ghost" onPress={resend} compact icon="refresh" />
          )}
        </View>
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  link: { minHeight: 40, justifyContent: 'center', alignSelf: 'flex-start' },
  underline: { textDecorationLine: 'underline' },
  heading: { gap: space.sm, marginTop: space.sm, marginBottom: space.xl },
  error: { marginTop: space.md },
  hint: {
    marginTop: space.xxl,
    padding: space.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.warningSoft,
    borderWidth: 1.5,
    borderColor: colors.warning,
    borderStyle: 'dashed',
    gap: 2,
  },
  hintCode: { letterSpacing: 6 },
  resend: { marginTop: space.xl, alignItems: 'center' },
});
