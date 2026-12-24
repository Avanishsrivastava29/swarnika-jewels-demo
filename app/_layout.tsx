import { Mukta_400Regular } from '@expo-google-fonts/mukta/400Regular';
import { Mukta_500Medium } from '@expo-google-fonts/mukta/500Medium';
import { Mukta_600SemiBold } from '@expo-google-fonts/mukta/600SemiBold';
import { Mukta_700Bold } from '@expo-google-fonts/mukta/700Bold';
import { CormorantGaramond_600SemiBold } from '@expo-google-fonts/cormorant-garamond/600SemiBold';
import { CormorantGaramond_700Bold } from '@expo-google-fonts/cormorant-garamond/700Bold';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { colors, fonts } from '@/config/theme';
import { useAppReady } from '@/services/auth';

SplashScreen.preventAutoHideAsync().catch(() => undefined);

const adminHeader = {
  headerStyle: { backgroundColor: colors.primary },
  headerTintColor: colors.textOnPrimary,
  headerTitleStyle: { fontFamily: fonts.heading, fontSize: 22, color: colors.textOnPrimary },
} as const;

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    CormorantGaramond_600SemiBold,
    CormorantGaramond_700Bold,
    Mukta_400Regular,
    Mukta_500Medium,
    Mukta_600SemiBold,
    Mukta_700Bold,
  });
  const dataReady = useAppReady();
  const ready = (fontsLoaded || fontError !== null) && dataReady;

  useEffect(() => {
    if (ready) SplashScreen.hideAsync().catch(() => undefined);
  }, [ready]);

  if (!ready) return null;

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.background },
          headerTintColor: colors.primary,
          headerTitleStyle: { fontFamily: fonts.heading, fontSize: 22, color: colors.text },
          headerTitleAlign: 'center',
          headerShadowVisible: false,
          headerBackButtonDisplayMode: 'minimal',
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="onboarding" options={{ headerShown: false, animation: 'fade' }} />
        <Stack.Screen name="login" options={{ headerShown: false, animation: 'fade' }} />
        <Stack.Screen name="otp" options={{ headerShown: false }} />
        <Stack.Screen name="setup" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false, animation: 'fade' }} />
        <Stack.Screen name="rates" options={{ title: 'Gold rates' }} />
        <Stack.Screen name="scheme/[id]" options={{ title: 'Scheme' }} />
        <Stack.Screen name="join/[id]" options={{ title: 'Join scheme' }} />
        <Stack.Screen name="my-scheme/[id]" options={{ title: 'My scheme' }} />
        <Stack.Screen name="pay" options={{ title: 'Payment' }} />
        <Stack.Screen name="receipt/[id]" options={{ title: 'Receipt' }} />
        <Stack.Screen name="product/[id]" options={{ title: 'Jewellery' }} />
        <Stack.Screen name="visit/index" options={{ title: 'Book a store visit' }} />
        <Stack.Screen name="visit/[id]" options={{ title: 'Visit booked', headerBackVisible: false }} />
        <Stack.Screen name="notifications" options={{ title: 'Notifications' }} />
        <Stack.Screen name="account/details" options={{ title: 'Personal details' }} />
        <Stack.Screen name="account/kyc" options={{ title: 'KYC status' }} />
        <Stack.Screen name="account/nominee" options={{ title: 'Nominee' }} />
        <Stack.Screen name="account/wishlist" options={{ title: 'Wishlist' }} />
        <Stack.Screen name="account/bookings" options={{ title: 'Store visits' }} />
        <Stack.Screen name="account/stores" options={{ title: 'Our showrooms' }} />
        <Stack.Screen name="account/faqs" options={{ title: 'FAQs' }} />
        <Stack.Screen name="account/terms" options={{ title: 'Terms' }} />
        <Stack.Screen name="admin/index" options={{ title: 'Jeweller view', ...adminHeader }} />
        <Stack.Screen name="admin/rates" options={{ title: 'Today’s rate', ...adminHeader }} />
        <Stack.Screen name="admin/cash" options={{ title: 'Cash payment', ...adminHeader }} />
        <Stack.Screen name="+not-found" options={{ title: 'Not found' }} />
      </Stack>
    </SafeAreaProvider>
  );
}
