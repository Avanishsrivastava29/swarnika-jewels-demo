/**
 * Notifications service (demo): an in-app inbox with read and unread states.
 * Real version: push notifications, with the same inbox kept in the database.
 */
import { useMemo } from 'react';

import type { AppNotification } from '@/lib/types';
import { useAppStore } from '@/store/appStore';

export function useNotifications(): AppNotification[] {
  const list = useAppStore((s) => s.notifications);
  return useMemo(() => [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt)), [list]);
}

export function useUnreadCount(): number {
  return useAppStore((s) => s.notifications.filter((n) => !n.read).length);
}

export function markNotificationRead(id: string): void {
  useAppStore.setState((s) => ({
    notifications: s.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
  }));
}

export function markNotificationUnread(id: string): void {
  useAppStore.setState((s) => ({
    notifications: s.notifications.map((n) => (n.id === id ? { ...n, read: false } : n)),
  }));
}

export function markAllNotificationsRead(): void {
  useAppStore.setState((s) => ({ notifications: s.notifications.map((n) => ({ ...n, read: true })) }));
}
