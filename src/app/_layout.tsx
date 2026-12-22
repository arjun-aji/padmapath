import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AudioCallModal } from '@/components/common/AudioCallModal';
import { ToastOverlay } from '@/components/common/ToastOverlay';
import { PadmaPathProvider } from '@/context/PadmaPathContext';
import { PadmaColors } from '@/theme/tokens';

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  useEffect(() => {
    SplashScreen.hideAsync().catch(() => {});
  }, []);

  return (
    <SafeAreaProvider>
      <PadmaPathProvider>
        <StatusBar style="dark" />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: PadmaColors.background },
            animation: 'slide_from_right',
          }}
        >
          <Stack.Screen name="index" />
          <Stack.Screen name="login" />
          <Stack.Screen name="register" />
          <Stack.Screen name="(doctor)" options={{ animation: 'fade' }} />
          <Stack.Screen name="(hospital)" options={{ animation: 'fade' }} />
          <Stack.Screen name="(admin)" options={{ animation: 'fade' }} />
          <Stack.Screen name="vacancy/[id]" />
          <Stack.Screen name="legal/[slug]" />
          <Stack.Screen name="notifications" />
          <Stack.Screen name="help-support" />
          <Stack.Screen name="settings" />
        </Stack>
        <ToastOverlay />
        <AudioCallModal />
      </PadmaPathProvider>
    </SafeAreaProvider>
  );
}
