/**
 * Profile service (demo): personal details, address, identity documents and nominee.
 * Real version: Supabase Postgres, with documents checked through a KYC provider.
 */
import { brand } from '@/config/brand';
import { demoConfig } from '@/config/demo';
import { toDayKey } from '@/lib/dates';
import type { Address, DocumentType, Gender, IdDocument, Nominee, Profile } from '@/lib/types';
import { dobError, isValidEmail, isValidName, isValidPin } from '@/lib/validation';
import { resetStore, useAppStore } from '@/store/appStore';

import { delay } from './internal';

export const NOMINEE_RELATIONS = ['Spouse', 'Son', 'Daughter', 'Mother', 'Father', 'Brother', 'Sister', 'Other'];

/** Cities with a showroom, offered as quick choices */
export const CITY_SUGGESTIONS = Array.from(new Set(brand.stores.map((s) => s.city)));

export const INDIAN_STATES = ['Uttar Pradesh', 'Bihar', 'Delhi', 'Madhya Pradesh', 'Rajasthan', 'Uttarakhand', 'Other'];

export function useProfile(): Profile {
  return useAppStore((s) => s.profile);
}

export class ProfileError extends Error {}

export async function updatePersonalDetails(input: { name: string; email: string; dob: string; gender: Gender }): Promise<void> {
  if (!isValidName(input.name)) throw new ProfileError('Please enter your full name.');
  const dobProblem = dobError(input.dob);
  if (dobProblem) throw new ProfileError(dobProblem);
  if (!isValidEmail(input.email)) throw new ProfileError('Please enter a valid email address, or leave it empty.');
  await delay(demoConfig.networkDelayMs / 2);
  useAppStore.setState((s) => ({
    profile: { ...s.profile, name: input.name.trim(), email: input.email.trim(), dob: input.dob, gender: input.gender },
  }));
}

export function addressError(a: Address): string | null {
  if (a.line1.trim().length < 3) return 'Please enter your house or flat number and street.';
  if (!isValidName(a.city)) return 'Please enter your city.';
  if (!a.state) return 'Please choose your state.';
  if (!isValidPin(a.pin)) return 'Please enter a 6-digit PIN code.';
  return null;
}

export async function updateAddress(address: Address): Promise<void> {
  const problem = addressError(address);
  if (problem) throw new ProfileError(problem);
  await delay(demoConfig.networkDelayMs / 2);
  const clean: Address = {
    line1: address.line1.trim(),
    line2: address.line2.trim(),
    city: address.city.trim(),
    state: address.state,
    pin: address.pin.trim(),
  };
  useAppStore.setState((s) => ({ profile: { ...s.profile, address: clean, city: clean.city } }));
}

/** Identity documents, in the order they are offered */
export const DOCUMENT_TYPES: {
  type: DocumentType;
  label: string;
  placeholder: string;
  hint: string;
  keyboard: 'number-pad' | 'default';
  /** Validates the typed number; returns a message or null */
  check: (value: string) => string | null;
  /** How the number is kept and shown */
  mask: (value: string) => string;
}[] = [
  {
    type: 'aadhaar',
    label: 'Aadhaar',
    placeholder: '1234 5678 9012',
    hint: '12 digits',
    keyboard: 'number-pad',
    check: (v) => (/^\d{12}$/.test(v.replace(/\s/g, '')) ? null : 'Enter the 12-digit Aadhaar number.'),
    mask: (v) => `XXXX XXXX ${v.replace(/\s/g, '').slice(-4)}`,
  },
  {
    type: 'voter',
    label: 'Voter ID',
    placeholder: 'ABC1234567',
    hint: '3 letters and 7 digits',
    keyboard: 'default',
    check: (v) => (/^[A-Z]{3}\d{7}$/.test(v.trim().toUpperCase()) ? null : 'Enter a Voter ID like ABC1234567.'),
    mask: (v) => `XXXXXX${v.trim().toUpperCase().slice(-4)}`,
  },
  {
    type: 'passport',
    label: 'Passport',
    placeholder: 'A1234567',
    hint: '1 letter and 7 digits',
    keyboard: 'default',
    check: (v) => (/^[A-Z]\d{7}$/.test(v.trim().toUpperCase()) ? null : 'Enter a passport number like A1234567.'),
    mask: (v) => `XXXX${v.trim().toUpperCase().slice(-4)}`,
  },
  {
    type: 'licence',
    label: 'Driving Licence',
    placeholder: 'UP32 20190012345',
    hint: 'State code and number, as on the card',
    keyboard: 'default',
    check: (v) =>
      /^[A-Z]{2}\d{2}\s?\d{11}$/.test(v.trim().toUpperCase()) ? null : 'Enter a licence number like UP32 20190012345.',
    mask: (v) => `XXXX XXXXXXX${v.replace(/\s/g, '').slice(-4)}`,
  },
];

export function documentLabel(type: DocumentType): string {
  return DOCUMENT_TYPES.find((d) => d.type === type)?.label ?? type;
}

/** True when at least one identity document has been added (needed to join a plan) */
export function hasIdentityDocument(profile: Profile): boolean {
  return Object.values(profile.documents).some(Boolean);
}

/** Simulated document check. Any correctly formatted number is accepted. */
export async function addDocument(type: DocumentType, value: string): Promise<IdDocument> {
  const def = DOCUMENT_TYPES.find((d) => d.type === type);
  if (!def) throw new ProfileError('Unknown document.');
  const problem = def.check(value);
  if (problem) throw new ProfileError(problem);
  await delay(demoConfig.networkDelayMs * 1.5);
  const doc: IdDocument = { masked: def.mask(value), addedOn: toDayKey(new Date()) };
  useAppStore.setState((s) => ({ profile: { ...s.profile, documents: { ...s.profile.documents, [type]: doc } } }));
  return doc;
}

export async function removeDocument(type: DocumentType): Promise<void> {
  useAppStore.setState((s) => {
    const documents = { ...s.profile.documents };
    delete documents[type];
    return { profile: { ...s.profile, documents } };
  });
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
  useAppStore.setState((s) => ({
    profile: { ...s.profile, nominee: { name: nominee.name.trim(), relation: nominee.relation } },
  }));
}

/** Demo only: "deleting" the account clears everything on the phone and starts the demo again */
export async function deleteAccount(): Promise<void> {
  await delay(demoConfig.networkDelayMs);
  resetStore();
}
