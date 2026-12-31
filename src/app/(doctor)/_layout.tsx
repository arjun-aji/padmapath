import React, { useEffect } from 'react';
import { ActivityIndicator, Platform, View } from 'react-native';
import { Tabs, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Briefcase,
  FileCheck2,
  LayoutDashboard,
  MessageSquare,
  User,
} from 'lucide-react-native';

import { usePadmaPath } from '@/context/PadmaPathContext';
import { useResponsive } from '@/hooks/useResponsive';
import { PadmaColors } from '@/theme/tokens';

export default function DoctorTabsLayout() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { showDesktopSidebar } = useResponsive();
  const { conversations, currentDoctor, currentUser, currentRole, isAuthLoading } = usePadmaPath();

  useEffect(() => {
    if (!isAuthLoading && (!currentUser || currentRole !== 'doctor')) {
      router.replace('/login');
    }
  }, [currentRole, currentUser, isAuthLoading, router]);

  if (isAuthLoading || !currentUser || currentRole !== 'doctor') {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: PadmaColors.background }}>
        <ActivityIndicator size="large" color={PadmaColors.primaryTeal} />
      </View>
    );
  }

  const unreadChats = conversations
    .filter((c) => c.doctorId === currentDoctor.id)
    .reduce((acc, c) => acc + c.unreadDoctor, 0);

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
          title: 'Home',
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
        name="applications"
        options={{
          title: 'Applications',
          tabBarIcon: ({ color, size }) => <FileCheck2 size={size - 1} color={color} />,
        }}
      />
      <Tabs.Screen
        name="messages"
        options={{
          title: 'Chat & Calls',
          tabBarBadge: unreadChats > 0 ? unreadChats : undefined,
          tabBarBadgeStyle: {
            backgroundColor: PadmaColors.gold,
            color: PadmaColors.deepTeal,
            fontSize: 10,
          },
          tabBarIcon: ({ color, size }) => <MessageSquare size={size - 1} color={color} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, size }) => <User size={size - 1} color={color} />,
        }}
      />
    </Tabs>
  );
}
