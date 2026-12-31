import React, { useEffect } from 'react';
import { ActivityIndicator, Platform, View } from 'react-native';
import { Tabs, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Building2,
  LayoutDashboard,
  Settings,
  ShieldCheck,
  Users,
} from 'lucide-react-native';

import { usePadmaPath } from '@/context/PadmaPathContext';
import { useResponsive } from '@/hooks/useResponsive';
import { PadmaColors } from '@/theme/tokens';

export default function AdminTabsLayout() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { showDesktopSidebar } = useResponsive();
  const { hospitals, currentUser, currentRole, isAuthLoading } = usePadmaPath();

  useEffect(() => {
    if (!isAuthLoading && (!currentUser || currentRole !== 'admin')) {
      router.replace('/login');
    }
  }, [currentRole, currentUser, isAuthLoading, router]);

  if (isAuthLoading || !currentUser || currentRole !== 'admin') {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: PadmaColors.background }}>
        <ActivityIndicator size="large" color={PadmaColors.primaryTeal} />
      </View>
    );
  }

  const pendingHospitals = hospitals.filter((h) => h.verificationStatus === 'Pending').length;
  const tabBarBottom = Math.max(insets.bottom, Platform.OS === 'ios' ? 18 : 10);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: PadmaColors.primaryTeal,
        tabBarInactiveTintColor: PadmaColors.textSecondary,
        tabBarStyle: showDesktopSidebar
          ? { display: 'none' }
          : {
              backgroundColor: PadmaColors.white,
              borderTopColor: PadmaColors.border,
              borderTopWidth: 1,
              height: 58 + tabBarBottom,
              paddingTop: 8,
              paddingBottom: tabBarBottom,
            },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
          marginTop: 2,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Overview',
          tabBarIcon: ({ color, size }) => <LayoutDashboard size={size - 1} color={color} />,
        }}
      />
      <Tabs.Screen
        name="doctors"
        options={{
          title: 'Doctors',
          tabBarIcon: ({ color, size }) => <Users size={size - 1} color={color} />,
        }}
      />
      <Tabs.Screen
        name="hospitals"
        options={{
          title: 'Hospitals',
          tabBarBadge: pendingHospitals > 0 ? pendingHospitals : undefined,
          tabBarBadgeStyle: {
            backgroundColor: PadmaColors.gold,
            color: PadmaColors.deepTeal,
            fontSize: 10,
          },
          tabBarIcon: ({ color, size }) => <Building2 size={size - 1} color={color} />,
        }}
      />
      <Tabs.Screen
        name="recruitments"
        options={{
          title: 'Recruitments',
          tabBarIcon: ({ color, size }) => <ShieldCheck size={size - 1} color={color} />,
        }}
      />
      <Tabs.Screen
        name="finance"
        options={{
          title: 'Finance',
          tabBarIcon: ({ color, size }) => <Settings size={size - 1} color={color} />,
        }}
      />
    </Tabs>
  );
}
