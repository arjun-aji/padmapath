import React, { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Bell, CheckCheck, MessageSquare, ShieldCheck } from 'lucide-react-native';

import { EmptyState } from '@/components/ui/EmptyState';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { usePadmaPath } from '@/context/PadmaPathContext';
import { PadmaColors, Radius, Shadows, Spacing, Typography } from '@/theme/tokens';
import {
  getDisclosedHospitalIdsForDoctor,
  sanitizeDoctorFacingText,
} from '@/utils/hospitalMasking';

export default function NotificationsScreen() {
  const router = useRouter();
  const {
    currentRole,
    currentDoctor,
    hospitals,
    disclosureConsents,
    notifications,
    unreadNotificationCount,
    markNotificationRead,
    markAllNotificationsRead,
  } = usePadmaPath();

  const disclosedIds = useMemo(
    () => getDisclosedHospitalIdsForDoctor(currentDoctor.id, disclosureConsents),
    [currentDoctor.id, disclosureConsents]
  );

  const roleNotifications = useMemo(() => {
    const target = currentRole ?? 'doctor';
    return notifications.filter((n) => n.targetRole === target);
  }, [currentRole, notifications]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScreenHeader
        title="Notifications"
        subtitle={
          unreadNotificationCount > 0
            ? `${unreadNotificationCount} unread alerts`
            : 'All caught up'
        }
        showBack
        rightAction={
          unreadNotificationCount > 0 ? (
            <Pressable onPress={markAllNotificationsRead} style={styles.markBtn}>
              <CheckCheck size={15} color={PadmaColors.primaryTeal} />
              <Text style={styles.markText}>Mark read</Text>
            </Pressable>
          ) : null
        }
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {roleNotifications.length === 0 ? (
          <EmptyState
            icon={<Bell size={28} color={PadmaColors.primaryTeal} />}
            title="No notifications yet"
            description="Discussion requests, verification alerts, and recruitment status changes appear here."
          />
        ) : (
          roleNotifications.map((item) => {
            const isDoctor = (currentRole ?? 'doctor') === 'doctor';
            const titleText = isDoctor
              ? sanitizeDoctorFacingText(item.title, hospitals, disclosedIds)
              : item.title;
            const bodyText = isDoctor
              ? sanitizeDoctorFacingText(item.message, hospitals, disclosedIds)
              : item.message;
            return (
              <Pressable
                key={item.id}
                onPress={() => {
                  markNotificationRead(item.id);
                  if (item.routeHint) router.push(item.routeHint as never);
                }}
                style={[styles.card, Shadows.soft, !item.read && styles.unreadCard]}
              >
                <View style={styles.iconBox}>
                  {item.type === 'message' || item.type === 'discussion_request' ? (
                    <MessageSquare size={18} color={PadmaColors.primaryTeal} />
                  ) : (
                    <ShieldCheck size={18} color={PadmaColors.gold} />
                  )}
                </View>
                <View style={{ flex: 1 }}>
                  <View style={styles.topRow}>
                    <Text numberOfLines={1} style={styles.title}>
                      {titleText}
                    </Text>
                    <Text style={styles.time}>{item.timestamp}</Text>
                  </View>
                  <Text style={styles.message}>{bodyText}</Text>
                </View>
                {!item.read ? <View style={styles.dot} /> : null}
              </Pressable>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: PadmaColors.background,
  },
  markBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: PadmaColors.white,
    borderWidth: 1,
    borderColor: PadmaColors.border,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: Radius.pill,
  },
  markText: {
    ...Typography.small,
    color: PadmaColors.primaryTeal,
    fontWeight: '700',
  },
  scrollContent: {
    padding: Spacing.base,
    paddingBottom: Spacing.xxl,
    maxWidth: 820,
    width: '100%',
    alignSelf: 'center',
  },
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.md,
    backgroundColor: PadmaColors.white,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: PadmaColors.border,
    padding: Spacing.base,
    marginBottom: Spacing.sm,
  },
  unreadCard: {
    borderColor: PadmaColors.gold,
    backgroundColor: '#FCFDFC',
  },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: Radius.md,
    backgroundColor: PadmaColors.tealTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  title: {
    ...Typography.bodySemiBold,
    color: PadmaColors.textPrimary,
    flex: 1,
    fontSize: 14,
  },
  time: {
    ...Typography.micro,
    color: PadmaColors.textMuted,
  },
  message: {
    ...Typography.small,
    color: PadmaColors.textSecondary,
    marginTop: 4,
    lineHeight: 19,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: PadmaColors.gold,
    marginTop: 6,
  },
});
