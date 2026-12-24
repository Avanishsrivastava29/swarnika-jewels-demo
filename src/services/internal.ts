/**
 * Helpers shared by the demo services. Not for screens.
 */
import { useAppStore } from '@/store/appStore';
import type { AppData, AppNotification } from '@/lib/types';

export function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Increments and returns a saved counter (receipt numbers, account numbers…) */
export function nextCounter(key: keyof AppData['counters']): number {
  const { counters } = useAppStore.getState();
  const value = counters[key] + 1;
  useAppStore.setState({ counters: { ...counters, [key]: value } });
  return value;
}

/** Adds an unread notification at the top of the list */
export function pushNotification(input: Omit<AppNotification, 'id' | 'createdAt' | 'read'>): void {
  const id = `ntf-${nextCounter('notification')}`;
  const notification: AppNotification = { ...input, id, createdAt: new Date().toISOString(), read: false };
  useAppStore.setState((s) => ({ notifications: [notification, ...s.notifications] }));
}
