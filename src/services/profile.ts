/**
 * Profile service (demo): personal details, nominee and KYC.
 * Real version: Supabase Postgres, with KYC through a verification provider.
 */
import { brand } from '@/config/brand';
import { demoConfig } from '@/config/demo';
import { toDayKey } from '@/lib/dates';
import type { Nominee, Profile } from '@/lib/types';
import { isValidEmail, isValidName, isValidPan, maskPan } from '@/lib/validation';
import { useAppStore } from '@/store/appStore';

import { delay } from './internal';

export const NOMINEE_RELATIONS = ['Spouse', 'Son', 'Daughter', 'Mother', 'Father', 'Brother', 'Sister', 'Other'];

/** Cities with a showroom, offered as quick choices */
export const CITY_SUGGESTIONS = Array.from(new Set(brand.stores.map((s) => s.city)));

export function useProfile(): Profile {
  return useAppStore((s) => s.profile);
}

export class ProfileError extends Error {}

export async function updatePersonalDetails(input: { name: string; city: string; email: string }): Promise<void> {
  if (!isValidName(input.name)) throw new ProfileError('Please enter your full name.');
  if (!isValidName(input.city)) throw new ProfileError('Please enter your city.');
  if (!isValidEmail(input.email)) throw new ProfileError('Please enter a valid email address, or leave it empty.');
  await delay(demoConfig.networkDelayMs / 2);
  useAppStore.setState((s) => ({
    profile: { ...s.profile, name: input.name.trim(), city: input.city.trim(), email: input.email.trim() },
  }));
}

export function nomineeError(nominee: Nominee): string | null {
  if (!isValidName(nominee.name)) return 'Please enter the nominee’s full name.';
  if (!nominee.relation) return 'Please choose how the nominee is related to you.';
  return null;
}

export async function updateNominee(nominee: Nominee): Promise<void> {
  const error = nomineeError(nominee);
  if (error) throw new ProfileError(error);
  await delay(demoConfig.networkDelayMs / 2);
  useAppStore.setState((s) => ({ profile: { ...s.profile, nominee: { name: nominee.name.trim(), relation: nominee.relation } } }));
}

/** Simulated PAN check. Any correctly formatted PAN passes. */
export async function verifyKyc(input: { pan: string; aadhaarLast4: string }): Promise<void> {
  if (!isValidPan(input.pan)) throw new ProfileError('Enter a PAN like ABCDE1234F.');
  if (!/^\d{4}$/.test(input.aadhaarLast4)) throw new ProfileError('Enter the last 4 digits of your Aadhaar.');
  await delay(demoConfig.networkDelayMs * 2);
  useAppStore.setState((s) => ({
    profile: {
      ...s.profile,
      kyc: {
        status: 'verified',
        panMasked: maskPan(input.pan),
        aadhaarLast4: input.aadhaarLast4,
        verifiedOn: toDayKey(new Date()),
      },
    },
  }));
}

/** Simulated re-check of an already verified KYC, used in the join flow */
export async function recheckKyc(): Promise<void> {
  await delay(demoConfig.networkDelayMs * 1.5);
}
