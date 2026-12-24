import { Tabs } from 'expo-router/js-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TabIcon, type TabIconName } from '@/components/TabIcons';
import { colors } from '@/config/theme';

function icon(name: TabIconName) {
  return function Icon({ focused }: { focused: boolean }) {
    return <TabIcon name={name} active={focused} />;
  };
}

/** Four tabs, icons only, as in the designs. Everything here can be browsed without logging in. */
export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          height: 62 + insets.bottom,
          paddingTop: 8,
          paddingBottom: Math.max(insets.bottom, 8),
        },
        sceneStyle: { backgroundColor: colors.background },
      }}
    >
      <Tabs.Screen name="home" options={{ title: 'Home', tabBarAccessibilityLabel: 'Home', tabBarIcon: icon('home') }} />
      <Tabs.Screen
        name="stores"
        options={{ title: 'Stores', tabBarAccessibilityLabel: 'Store locations', tabBarIcon: icon('stores') }}
      />
      <Tabs.Screen
        name="care"
        options={{ title: 'Customer care', tabBarAccessibilityLabel: 'Customer care', tabBarIcon: icon('care') }}
      />
      <Tabs.Screen
        name="profile"
        options={{ title: 'Profile', tabBarAccessibilityLabel: 'Profile', tabBarIcon: icon('profile') }}
      />
    </Tabs>
  );
}
