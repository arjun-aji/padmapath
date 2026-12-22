import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { usePathname, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Bell,
  Briefcase,
  Building2,
  CreditCard,
  FileCheck2,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Scale,
  Settings,
  ShieldCheck,
  User,
  Users,
} from 'lucide-react-native';

import { usePadmaPath } from '@/context/PadmaPathContext';
import { useResponsive } from '@/hooks/useResponsive';
import { PadmaColors, Radius, Spacing, Typography } from '@/theme/tokens';
import { UserRole } from '@/types';
import { PadmaLogo } from './PadmaLogo';

interface NavItem {
  label: string;
  route: string;
  icon: React.ComponentType<{ size?: number; color?: string }>;
}

const ROLE_NAV: Record<UserRole, NavItem[]> = {
  doctor: [
    { label: 'Dashboard', route: '/(doctor)', icon: LayoutDashboard },
    { label: 'Vacancies', route: '/(doctor)/vacancies', icon: Briefcase },
    { label: 'Applications', route: '/(doctor)/applications', icon: FileCheck2 },
    { label: 'Chat & Calls', route: '/(doctor)/messages', icon: MessageSquare },
    { label: 'Profile & Docs', route: '/(doctor)/profile', icon: User },
  ],
  hospital: [
    { label: 'Dashboard', route: '/(hospital)', icon: LayoutDashboard },
    { label: 'Vacancies', route: '/(hospital)/vacancies', icon: Briefcase },
    { label: 'Applicant Queue', route: '/(hospital)/applicants', icon: Users },
    { label: 'Chat & Workflow', route: '/(hospital)/messages', icon: MessageSquare },
    { label: 'Finance & Profile', route: '/(hospital)/finance', icon: CreditCard },
  ],
  admin: [
    { label: 'Overview', route: '/(admin)', icon: LayoutDashboard },
    { label: 'Doctors', route: '/(admin)/doctors', icon: Users },
    { label: 'Hospitals', route: '/(admin)/hospitals', icon: Building2 },
    { label: 'Recruitments', route: '/(admin)/recruitments', icon: ShieldCheck },
    { label: 'Finance & Config', route: '/(admin)/finance', icon: Settings },
  ],
};

interface ResponsiveShellProps {
  children: React.ReactNode;
  role: UserRole;
  /** Set true when the screen renders its own dark-teal top SafeArea header */
  darkTopBleed?: boolean;
}

export function ResponsiveShell({ children, role, darkTopBleed = false }: ResponsiveShellProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { showDesktopSidebar } = useResponsive();
  const { currentUser, unreadNotificationCount, logout } = usePadmaPath();

  const navItems = ROLE_NAV[role];

  if (!showDesktopSidebar) {
    return (
      <SafeAreaView
        style={[
          styles.mobileContainer,
          darkTopBleed && { backgroundColor: PadmaColors.deepTeal },
        ]}
        edges={darkTopBleed ? ['top'] : ['top']}
      >
        <View style={styles.mobileInner}>{children}</View>
      </SafeAreaView>
    );
  }

  return (
    <View style={styles.desktopRoot}>
      <View style={styles.sidebar}>
        <View style={styles.logoArea}>
          <PadmaLogo variant="wordmark" width={204} height={68} />
          <View style={styles.roleBadge}>
            <Text style={styles.roleBadgeText}>
              {role === 'doctor'
                ? 'Doctor Portal'
                : role === 'hospital'
                ? 'Hospital / Recruiter'
                : 'Super Admin'}
            </Text>
          </View>
        </View>

        <ScrollView style={styles.navList} showsVerticalScrollIndicator={false}>
          {navItems.map((item) => {
            const IconComp = item.icon;
            const normalizedPath = pathname === '/' ? `/(${role})` : pathname;
            const active =
              normalizedPath === item.route ||
              (item.route !== `/(${role})` && pathname.startsWith(item.route.replace(`/(${role})`, '')));

            return (
              <Pressable
                key={item.route}
                onPress={() => router.push(item.route as never)}
                style={({ pressed }) => [
                  styles.navItem,
                  active && styles.navItemActive,
                  pressed && { opacity: 0.85 },
                ]}
              >
                <IconComp
                  size={18}
                  color={active ? PadmaColors.deepTeal : PadmaColors.lightGold}
                />
                <Text style={[styles.navText, active && styles.navTextActive]}>
                  {item.label}
                </Text>
              </Pressable>
            );
          })}

          <View style={styles.sidebarDivider} />

          <Pressable
            onPress={() => router.push('/notifications')}
            style={styles.navItem}
          >
            <Bell size={18} color={PadmaColors.lightGold} />
            <Text style={styles.navText}>
              Notifications{unreadNotificationCount > 0 ? ` (${unreadNotificationCount})` : ''}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => router.push('/legal/privacy')}
            style={styles.navItem}
          >
            <Scale size={18} color={PadmaColors.lightGold} />
            <Text style={styles.navText}>Legal & Privacy</Text>
          </Pressable>

          <Pressable
            onPress={() => router.push('/help-support')}
            style={styles.navItem}
          >
            <HelpCircle size={18} color={PadmaColors.lightGold} />
            <Text style={styles.navText}>Help & Support</Text>
          </Pressable>
        </ScrollView>

        <View style={styles.sidebarFooter}>
          <Text numberOfLines={1} style={styles.userEmail}>
            {currentUser?.email ?? `${role}@padmapath.demo`}
          </Text>
          <Pressable
            onPress={() => {
              logout();
              router.replace('/login');
            }}
            style={styles.logoutBtn}
          >
            <LogOut size={16} color={PadmaColors.gold} />
            <Text style={styles.logoutText}>Sign Out</Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.desktopMain}>
        <View style={styles.desktopInner}>{children}</View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  mobileContainer: {
    flex: 1,
    backgroundColor: PadmaColors.background,
  },
  mobileInner: {
    flex: 1,
    backgroundColor: PadmaColors.background,
  },
  desktopRoot: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: PadmaColors.background,
  },
  sidebar: {
    width: 248,
    backgroundColor: PadmaColors.deepTeal,
    borderRightWidth: 1,
    borderRightColor: 'rgba(212,177,95,0.2)',
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.lg,
    justifyContent: 'space-between',
  },
  logoArea: {
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  roleBadge: {
    marginTop: Spacing.sm,
    backgroundColor: 'rgba(212,177,95,0.16)',
    borderWidth: 1,
    borderColor: 'rgba(212,177,95,0.45)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: Radius.pill,
  },
  roleBadgeText: {
    ...Typography.small,
    color: PadmaColors.lightGold,
    fontWeight: '700',
  },
  navList: {
    flex: 1,
  },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: 11,
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.md,
    marginBottom: 4,
  },
  navItemActive: {
    backgroundColor: PadmaColors.gold,
  },
  navText: {
    ...Typography.bodyMedium,
    color: PadmaColors.white,
    fontSize: 14,
  },
  navTextActive: {
    color: PadmaColors.deepTeal,
    fontWeight: '700',
  },
  sidebarDivider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.12)',
    marginVertical: Spacing.md,
  },
  sidebarFooter: {
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.12)',
    gap: Spacing.sm,
  },
  userEmail: {
    ...Typography.small,
    color: 'rgba(255,255,255,0.7)',
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: 9,
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.md,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  logoutText: {
    ...Typography.caption,
    color: PadmaColors.gold,
    fontWeight: '700',
  },
  desktopMain: {
    flex: 1,
    alignItems: 'center',
  },
  desktopInner: {
    flex: 1,
    width: '100%',
    maxWidth: 1180,
  },
});
