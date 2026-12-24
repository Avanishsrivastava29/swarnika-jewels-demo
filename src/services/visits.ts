/**
 * Store locations and store visit bookings (demo).
 * Real version: bookings in Supabase Postgres, visible to showroom staff.
 */
import { useMemo } from 'react';

import { brand, type StoreLocation } from '@/config/brand';
import { demoConfig } from '@/config/demo';
import { addDays, formatDayMonth, formatWeekday, fromDayKey, toDayKey } from '@/lib/dates';
import type { Booking } from '@/lib/types';
import { isValidIndianMobile, isValidName } from '@/lib/validation';
import { useAppStore } from '@/store/appStore';

import { delay, nextCounter } from './internal';
import { getProductName } from './products';

export type { StoreLocation };

const STORES: readonly StoreLocation[] = brand.stores;

export function useStoreLocations(): readonly StoreLocation[] {
  return STORES;
}

export function getStoreLocation(id: string | undefined): StoreLocation | undefined {
  return STORES.find((s) => s.id === id);
}

/** The showroom in the customer's city, or the first one */
export function useNearestStore(): StoreLocation {
  const city = useAppStore((s) => s.profile.city);
  return useMemo(() => {
    const match = STORES.find((s) => s.city.toLowerCase() === city.trim().toLowerCase());
    return match ?? STORES[0]!;
  }, [city]);
}

export type VisitDay = { key: string; weekday: string; dayMonth: string };

/** Bookable days, starting tomorrow */
export function getVisitDays(now: Date = new Date()): VisitDay[] {
  return Array.from({ length: demoConfig.visitDaysAhead }, (_, i) => {
    const d = addDays(now, i + 1);
    return { key: toDayKey(d), weekday: formatWeekday(d), dayMonth: formatDayMonth(d) };
  });
}

export type SlotState = 'open' | 'full' | 'yours';

/** Time slots for a showroom on a day. One slot a day is shown as full, so the demo looks realistic. */
export function useSlots(storeId: string, day: string): { slot: string; state: SlotState }[] {
  const bookings = useAppStore((s) => s.bookings);
  return useMemo(() => {
    const storeIndex = Math.max(
      0,
      STORES.findIndex((s) => s.id === storeId),
    );
    const fullIndex = (fromDayKey(day).getDate() + storeIndex * 2) % demoConfig.visitSlots.length;
    return demoConfig.visitSlots.map((slot, i) => {
      const yours = bookings.some((b) => b.status === 'confirmed' && b.storeId === storeId && b.day === day && b.slot === slot);
      return { slot, state: yours ? 'yours' : i === fullIndex ? 'full' : 'open' };
    });
  }, [bookings, storeId, day]);
}

export class BookingError extends Error {}

export async function bookVisit(input: {
  storeId: string;
  day: string;
  slot: string;
  productId?: string;
  note: string;
  /** Needed when booking without logging in */
  guest?: { name: string; mobile: string };
}): Promise<Booking> {
  if (!getStoreLocation(input.storeId)) throw new BookingError('Please choose a showroom.');
  if (input.guest) {
    if (!isValidName(input.guest.name)) throw new BookingError('Please enter your name, so the showroom knows whom to expect.');
    if (!isValidIndianMobile(input.guest.mobile))
      throw new BookingError('Enter a 10-digit mobile number starting with 6, 7, 8 or 9.');
  }
  await delay(demoConfig.networkDelayMs);
  const n = nextCounter('booking');
  const booking: Booking = {
    id: `bkg-${n}`,
    reference: `${brand.code}-V-${n}`,
    storeId: input.storeId,
    day: input.day,
    slot: input.slot,
    productId: input.productId,
    note: input.note.trim(),
    guestName: input.guest?.name.trim(),
    guestMobile: input.guest?.mobile,
    status: 'confirmed',
    createdAt: new Date().toISOString(),
  };
  useAppStore.setState((s) => ({ bookings: [booking, ...s.bookings] }));
  return booking;
}

export async function cancelBooking(id: string): Promise<void> {
  useAppStore.setState((s) => ({
    bookings: s.bookings.map((b) => (b.id === id ? { ...b, status: 'cancelled' } : b)),
  }));
}

export type BookingView = Booking & { store: StoreLocation | undefined; productName: string | undefined; isPast: boolean };

/** Bookings: upcoming first (soonest first), then past and cancelled */
export function useBookings(): BookingView[] {
  const bookings = useAppStore((s) => s.bookings);
  return useMemo(() => {
    const today = toDayKey(new Date());
    const views = bookings.map((b) => ({
      ...b,
      store: getStoreLocation(b.storeId),
      productName: getProductName(b.productId),
      isPast: b.day < today,
    }));
    const active = views.filter((b) => b.status === 'confirmed' && !b.isPast).sort((a, b) => a.day.localeCompare(b.day));
    const rest = views.filter((b) => !(b.status === 'confirmed' && !b.isPast));
    return [...active, ...rest];
  }, [bookings]);
}

export function useBooking(id: string | undefined): BookingView | undefined {
  return useBookings().find((b) => b.id === id);
}
