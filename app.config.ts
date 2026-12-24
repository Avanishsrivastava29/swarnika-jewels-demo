import { loadModuleSync } from '@expo/require-utils';
import type { ConfigContext, ExpoConfig } from 'expo/config';
import path from 'node:path';

import type { Brand } from './src/config/brand';

// Expo compiles this config file but not the files it imports, so brand.ts is
// loaded with Expo's own TypeScript loader.
const { brand } = loadModuleSync(path.join(__dirname, 'src/config/brand.ts')) as { brand: Brand };

/**
 * The app's name and splash colours come from src/config/brand.ts.
 * Icons are image files in ./assets: replace them when rebranding (see README).
 */
export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: brand.name,
  slug: 'swarnika-demo',
  scheme: 'swarnikademo',
  version: '1.1.0',
  orientation: 'portrait',
  icon: './assets/icon.png',
  userInterfaceStyle: 'light',
  backgroundColor: brand.colors.background,
  ios: {
    supportsTablet: false,
    bundleIdentifier: 'com.example.swarnikademo',
  },
  android: {
    package: 'com.example.swarnikademo',
    versionCode: 2,
    adaptiveIcon: {
      backgroundColor: brand.colors.primary,
      foregroundImage: './assets/android-icon-foreground.png',
      monochromeImage: './assets/android-icon-monochrome.png',
    },
    predictiveBackGestureEnabled: false,
  },
  web: {
    favicon: './assets/favicon.png',
    output: 'single',
  },
  plugins: [
    'expo-router',
    'expo-status-bar',
    'expo-font',
    [
      'expo-splash-screen',
      {
        image: './assets/splash-icon.png',
        imageWidth: 160,
        resizeMode: 'contain',
        backgroundColor: brand.colors.background,
      },
    ],
  ],
});
