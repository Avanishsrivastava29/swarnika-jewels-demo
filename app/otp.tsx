import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { DemoBadge } from '@/components/Badges';
import { Button } from '@/components/Button';
import { OtpInput, type OtpInputHandle } from '@/components/OtpInput';
import { Screen } from '@/components/Screen';
import { colors, radius, space } from '@/config/theme';
import { formatMobile } from '@/lib/format';
import { otpSettings, requestOtp, verifyOtp } from '@/services/auth';

export default function Otp() {
  const { mobile = '' } = useLocalSearchParams<{ mobile?: string }>();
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
      router.replace(result.needsProfile ? '/setup' : '/home');
    },
    [mobile],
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
    else router.replace('/login');
  };

  const timer = `0:${String(seconds).padStart(2, '0')}`;

  return (
    <Screen
      edges={['top', 'bottom', 'left', 'right']}
      footer={<Button title="Verify and continue" onPress={() => verify(code)} loading={verifying} />}
    >
      <View style={styles.topRow}>
        <Pressable accessibilityRole="button" onPress={changeNumber} hitSlop={10} style={styles.link}>
          <AppText variant="bodyStrong" color={colors.primary}>
            ‹ Change number
          </AppText>
        </Pressable>
        <DemoBadge />
      </View>

      <View style={styles.heading}>
        <AppText variant="title" accessibilityRole="header">
          Enter the code
        </AppText>
        <AppText variant="body" color={colors.textMuted}>
          We sent a 6-digit code to {formatMobile(mobile)}.
        </AppText>
      </View>

      <OtpInput ref={otpRef} value={code} onChange={onChange} length={otpSettings.length} error={!!error} />

      {error ? (
        <AppText variant="smallStrong" color={colors.danger} align="center" style={styles.error} accessibilityLiveRegion="assertive">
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
  );
}

const styles = StyleSheet.create({
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  link: { minHeight: 48, justifyContent: 'center' },
  heading: { gap: space.sm, marginTop: space.xl, marginBottom: space.xxl },
  error: { marginTop: space.md },
  hint: {
    marginTop: space.xxl,
    padding: space.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.warningSoft,
    gap: 2,
  },
  hintCode: { letterSpacing: 6 },
  resend: { marginTop: space.xl, alignItems: 'center' },
});
