import React, { useEffect } from 'react';
import { ActivityIndicator, Platform, View } from 'react-native';
import { Tabs, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Briefcase,
  Building2,
  LayoutDashboard,
  MessageSquare,
  Users,
} from 'lucide-react-native';

import { usePadmaPath } from '@/context/PadmaPathContext';
import { useResponsive } from '@/hooks/useResponsive';
import { PadmaColors } from '@/theme/tokens';

export default function HospitalTabsLayout() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { showDesktopSidebar } = useResponsive();
  const { applications, currentHospital, currentUser, currentRole, isAuthLoading } = usePadmaPath();

  useEffect(() => {
    if (!isAuthLoading && (!currentUser || currentRole !== 'hospital')) {
      router.replace('/login');
    }
  }, [currentRole, currentUser, isAuthLoading, router]);

  if (isAuthLoading || !currentUser || currentRole !== 'hospital') {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: PadmaColors.background }}>
        <ActivityIndicator size="large" color={PadmaColors.primaryTeal} />
      </View>
    );
  }

  const reviewQueueCount = applications.filter(
    (a) =>
      a.hospitalId === currentHospital.id &&
      (a.queueDecision === 'In Review' || a.queueDecision === 'Held')
  ).length;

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
          title: 'Dashboard',
          tabBarIcon: ({ color, size }) => <LayoutDashboard size={size - 1} color={color} />,
        }}
      />
      <Tabs.Screen
        name="vacancies"
        options={{
          title: 'Vacancies',
          tabBarIcon: ({ color, size }) => <Briefcase size={size - 1} color={color} />,
        }}
      />
      <Tabs.Screen
        name="applicants"
        options={{
          title: 'Queue',
          tabBarBadge: reviewQueueCount > 0 ? reviewQueueCount : undefined,
          tabBarBadgeStyle: {
            backgroundColor: PadmaColors.gold,
            color: PadmaColors.deepTeal,
            fontSize: 10,
          },
          tabBarIcon: ({ color, size }) => <Users size={size - 1} color={color} />,
        }}
      />
      <Tabs.Screen
        name="messages"
        options={{
          title: 'Chat & Calls',
          tabBarIcon: ({ color, size }) => <MessageSquare size={size - 1} color={color} />,
        }}
      />
      <Tabs.Screen
        name="finance"
        options={{
          title: 'Profile & Pay',
          tabBarIcon: ({ color, size }) => <Building2 size={size - 1} color={color} />,
        }}
      />
    </Tabs>
  );
}
