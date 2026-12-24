import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { EmptyState } from '@/components/Illustrations';
import { openLink } from '@/components/navigation';
import { LoginGate } from '@/components/LoginGate';
import { Screen } from '@/components/Screen';
import { colors, hardEdge, radius, space } from '@/config/theme';
import { formatMoment } from '@/lib/dates';
import type { AppNotification, NotificationType } from '@/lib/types';
import {
  markAllNotificationsRead,
  markNotificationRead,
  markNotificationUnread,
  useNotifications,
  useUnreadCount,
} from '@/services/notifications';

const ICONS: Record<NotificationType, ComponentProps<typeof Ionicons>['name']> = {
  due: 'calendar-outline',
  payment: 'checkmark-circle-outline',
  rate: 'trending-up-outline',
  offer: 'pricetag-outline',
};

export default function NotificationsGate() {
  return (
    <LoginGate title="Notifications">
      <Notifications />
    </LoginGate>
  );
}

function Notifications() {
  const list = useNotifications();
  const unread = useUnreadCount();

  const open = (n: AppNotification) => {
    markNotificationRead(n.id);
    if (n.link) openLink(n.link);
  };

  return (
    <Screen title="Notifications">
      <View style={styles.summaryRow}>
        <AppText variant="small" style={styles.flex}>
          {unread > 0 ? `${unread} unread` : 'All caught up'}. Tap to open, press and hold to mark as unread.
        </AppText>
        {unread > 0 ? (
          <Pressable accessibilityRole="button" onPress={markAllNotificationsRead} hitSlop={8} style={styles.markAll}>
            <Ionicons name="checkmark-done" size={18} color={colors.primary} />
            <AppText variant="smallStrong" color={colors.primary}>
              Mark all read
            </AppText>
          </Pressable>
        ) : null}
      </View>

      {list.length === 0 ? (
        <EmptyState
          icon="notifications-off-outline"
          title="No notifications"
          body="We will let you know about due dates, payments, rates and offers."
        />
      ) : (
        <View style={styles.list}>
          {list.map((n) => (
            <Pressable
              key={n.id}
              accessibilityRole="button"
              accessibilityLabel={`${n.read ? '' : 'Unread. '}${n.title}. ${n.body}`}
              accessibilityHint="Opens the related screen. Press and hold to mark as unread."
              onPress={() => open(n)}
              onLongPress={() => (n.read ? markNotificationUnread(n.id) : markNotificationRead(n.id))}
              style={({ pressed }) => [styles.item, !n.read ? styles.unread : null, pressed ? styles.pressed : null]}
            >
              <View style={[styles.icon, !n.read ? styles.iconUnread : null]}>
                <Ionicons name={ICONS[n.type]} size={22} color={colors.primary} />
              </View>
              <View style={styles.flex}>
                <View style={styles.titleRow}>
                  <AppText variant={n.read ? 'body' : 'bodyStrong'} style={styles.flex}>
                    {n.title}
                  </AppText>
                  {!n.read ? <View style={styles.dot} accessibilityElementsHidden /> : null}
                </View>
                <AppText variant="small" color={n.read ? colors.textMuted : colors.text}>
                  {n.body}
                </AppText>
                <AppText variant="small" style={styles.time}>
                  {formatMoment(n.createdAt)}
                </AppText>
              </View>
            </Pressable>
          ))}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  summaryRow: { flexDirection: 'row', alignItems: 'center', gap: space.md, marginBottom: space.md },
  markAll: { flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 44 },
  list: { gap: space.sm },
  item: {
    flexDirection: 'row',
    gap: space.md,
    padding: space.lg,
    borderRadius: radius.lg,
    ...hardEdge,
    backgroundColor: colors.surface,
  },
  unread: { backgroundColor: colors.accentSoft, borderColor: colors.accent },
  pressed: { opacity: 0.85 },
  icon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconUnread: { backgroundColor: colors.surface },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.primary },
  time: { marginTop: 4 },
});
