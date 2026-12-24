import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { createSeedData } from '@/data/seed';
import { addDaysToKey, diffDays, shiftIso, toDayKey } from '@/lib/dates';
import type { AppData } from '@/lib/types';

/**
 * The app's state, saved on the phone with AsyncStorage.
 *
 * The store holds data only. Business rules live in src/services, which read and
 * write the store. Screens talk to services, never to this file or to src/data.
 */
export type AppState = AppData;

const STORAGE_KEY = 'swarnika-demo-data';
const STORAGE_VERSION = 2;

/**
 * Keeps the demo current: if the app is opened on a later day than the data was
 * created, every saved date moves forward by the same number of days. The 7th
 * instalment is then still "due in 5 days" and the rate still "updated today".
 */
export function rebaseDates(data: AppData, today: string): AppData {
  const shift = diffDays(data.anchorDay, today);
  if (shift <= 0) return data;
  return {
    ...data,
    anchorDay: today,
    rates: { ...data.rates, updatedAt: shiftIso(data.rates.updatedAt, shift) },
    profile: {
      ...data.profile,
      documents: Object.fromEntries(
        Object.entries(data.profile.documents).map(([type, doc]) => [
          type,
          doc ? { ...doc, addedOn: addDaysToKey(doc.addedOn, shift) } : doc,
        ]),
      ),
    },
    enrolments: data.enrolments.map((e) => ({
      ...e,
      startDay: addDaysToKey(e.startDay, shift),
      joinedAt: shiftIso(e.joinedAt, shift),
    })),
    transactions: data.transactions.map((t) => ({ ...t, paidAt: shiftIso(t.paidAt, shift) })),
    bookings: data.bookings.map((b) => ({
      ...b,
      day: addDaysToKey(b.day, shift),
      createdAt: shiftIso(b.createdAt, shift),
    })),
    notifications: data.notifications.map((n) => ({ ...n, createdAt: shiftIso(n.createdAt, shift) })),
    vouchers: data.vouchers.map((v) => ({ ...v, day: addDaysToKey(v.day, shift) })),
    feedback: data.feedback.map((f) => ({ ...f, createdAt: shiftIso(f.createdAt, shift) })),
  };
}

function pickData(state: AppState): AppData {
  return {
    anchorDay: state.anchorDay,
    session: state.session,
    profile: state.profile,
    rates: state.rates,
    enrolments: state.enrolments,
    transactions: state.transactions,
    wishlist: state.wishlist,
    bookings: state.bookings,
    notifications: state.notifications,
    vouchers: state.vouchers,
    feedback: state.feedback,
    counters: state.counters,
  };
}

export const useAppStore = create<AppState>()(
  persist(() => createSeedData(), {
    name: STORAGE_KEY,
    version: STORAGE_VERSION,
    storage: createJSONStorage(() => AsyncStorage),
    partialize: pickData,
    // Saved data from an older, incompatible version is replaced by fresh demo data.
    migrate: () => createSeedData(),
    merge: (persisted, current) => {
      if (!persisted || typeof persisted !== 'object') return current;
      const merged = { ...current, ...(persisted as Partial<AppData>) };
      return rebaseDates(merged, toDayKey(new Date()));
    },
  }),
);

/** Replaces everything with fresh starting data */
export function resetStore(): void {
  useAppStore.setState(createSeedData(), true);
}

/** Resolves once saved data has been loaded from the phone */
export function onStoreHydrated(callback: () => void): () => void {
  if (useAppStore.persist.hasHydrated()) {
    callback();
    return () => undefined;
  }
  return useAppStore.persist.onFinishHydration(callback);
}
