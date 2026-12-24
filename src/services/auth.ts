/**
 * Auth service (demo).
 * Real version: Supabase phone login with SMS sent through MSG91.
 */
import { useEffect, useState } from 'react';

import { demoConfig } from '@/config/demo';
import type { Session } from '@/lib/types';
import { isValidIndianMobile, isValidName } from '@/lib/validation';
import { onStoreHydrated, useAppStore } from '@/store/appStore';

import { delay } from './internal';

export const otpSettings = {
  length: demoConfig.otpLength,
  resendSeconds: demoConfig.otpResendSeconds,
  /** Shown on the OTP screen as a hint, because the demo never sends an SMS */
  demoHint: demoConfig.otp,
};

/** True once saved data has been loaded from the phone */
export function useAppReady(): boolean {
  const [ready, setReady] = useState(() => useAppStore.persist.hasHydrated());
  useEffect(() => onStoreHydrated(() => setReady(true)), []);
  return ready;
}

export function useSession(): Session {
  return useAppStore((s) => s.session);
}

/** Where the app should open, given the session */
export function startRoute(session: Session): '/onboarding' | '/login' | '/setup' | '/home' {
  if (!session.onboardingSeen) return '/onboarding';
  if (!session.loggedIn) return '/login';
  if (!session.profileComplete) return '/setup';
  return '/home';
}

export function completeOnboarding(): void {
  useAppStore.setState((s) => ({ session: { ...s.session, onboardingSeen: true } }));
}

export class AuthError extends Error {}

/** Pretends to send an OTP by SMS. */
export async function requestOtp(mobile: string): Promise<void> {
  if (!isValidIndianMobile(mobile)) {
    throw new AuthError('Enter a 10-digit mobile number starting with 6, 7, 8 or 9.');
  }
  await delay(demoConfig.networkDelayMs);
}

export type VerifyResult = { ok: true; needsProfile: boolean } | { ok: false; message: string };

/** Checks the OTP. In the demo the correct code is always 123456. */
export async function verifyOtp(mobile: string, code: string): Promise<VerifyResult> {
  await delay(demoConfig.networkDelayMs);
  if (code !== demoConfig.otp) {
    return { ok: false, message: 'That code is not right. Please check and try again.' };
  }
  const { session, profile } = useAppStore.getState();
  useAppStore.setState({
    session: { ...session, loggedIn: true },
    profile: { ...profile, mobile },
  });
  return { ok: true, needsProfile: !session.profileComplete };
}

/** Saves name and city after the first login */
export async function completeProfile(input: { name: string; city: string }): Promise<void> {
  if (!isValidName(input.name)) throw new AuthError('Please enter your full name.');
  if (!isValidName(input.city)) throw new AuthError('Please enter your city.');
  await delay(demoConfig.networkDelayMs / 2);
  useAppStore.setState((s) => ({
    profile: { ...s.profile, name: input.name.trim(), city: input.city.trim() },
    session: { ...s.session, profileComplete: true },
  }));
}

/** Logs out but keeps the customer's data on the phone */
export async function logout(): Promise<void> {
  useAppStore.setState((s) => ({ session: { ...s.session, loggedIn: false } }));
}
