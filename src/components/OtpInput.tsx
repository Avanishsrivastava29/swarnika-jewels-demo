import { forwardRef, useImperativeHandle, useRef, useState } from 'react';
import { Platform, StyleSheet, TextInput, View, type TextInputInstance } from 'react-native';

import { colors, fonts, radius, space } from '@/config/theme';
import { digitsOnly } from '@/lib/validation';

import { AppText } from './AppText';

export type OtpInputHandle = { focus: () => void };

/**
 * Six boxes backed by one hidden text field, so paste and SMS autofill work.
 */
export const OtpInput = forwardRef<
  OtpInputHandle,
  { value: string; onChange: (code: string) => void; length: number; error?: boolean; autoFocus?: boolean }
>(function OtpInput({ value, onChange, length, error = false, autoFocus = true }, ref) {
  const input = useRef<TextInputInstance>(null);
  const [focused, setFocused] = useState(false);
  useImperativeHandle(ref, () => ({ focus: () => input.current?.focus() }));

  return (
    <View style={styles.wrap}>
      <View style={[styles.row, styles.noTouch]}>
        {Array.from({ length }, (_, i) => {
          const char = value[i] ?? '';
          const active = focused && (i === value.length || (value.length === length && i === length - 1));
          return (
            <View
              key={i}
              style={[styles.box, char ? styles.filled : null, active ? styles.active : null, error ? styles.error : null]}
            >
              <AppText variant="number" maxFontSizeMultiplier={1.2}>
                {char}
              </AppText>
            </View>
          );
        })}
      </View>
      <TextInput
        ref={input}
        value={value}
        onChangeText={(t) => onChange(digitsOnly(t, length))}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete={Platform.OS === 'android' ? 'sms-otp' : 'one-time-code'}
        maxLength={length}
        autoFocus={autoFocus}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        caretHidden
        contextMenuHidden={false}
        accessibilityLabel={`Enter the ${length}-digit code`}
        style={styles.hidden}
      />
    </View>
  );
});

const styles = StyleSheet.create({
  wrap: { position: 'relative' },
  row: { flexDirection: 'row', gap: space.sm, justifyContent: 'center' },
  noTouch: { pointerEvents: 'none' },
  box: {
    flex: 1,
    maxWidth: 56,
    height: 62,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.ink,
    borderRightWidth: 3,
    borderBottomWidth: 3,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filled: { backgroundColor: colors.surfaceAlt },
  active: { borderColor: colors.primary },
  error: { borderColor: colors.danger, backgroundColor: colors.dangerSoft },
  hidden: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 0.02,
    color: 'transparent',
    fontFamily: fonts.body,
    fontSize: 1,
  },
});
