import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Bookmark, Building2, CheckCircle2, MapPin, Users } from 'lucide-react-native';

import { Badge } from '@/components/ui/Badge';
import { PadmaColors, Radius, Shadows, Spacing, Typography } from '@/theme/tokens';
import { Vacancy } from '@/types';
import { formatINR } from '@/utils/formatters';

interface VacancyCardProps {
  vacancy: Vacancy;
  hospitalDisplayName?: string;
  masked?: boolean;
  saved?: boolean;
  appliedStatus?: string;
  onPress: () => void;
  onToggleSave?: () => void;
  onApply?: () => void;
}

export function VacancyCard({
  vacancy,
  hospitalDisplayName,
  masked = false,
  saved = false,
  appliedStatus,
  onPress,
  onToggleSave,
  onApply,
}: VacancyCardProps) {
  const shownHospitalName =
    hospitalDisplayName ??
    (masked ? vacancy.hospitalAnonymisedLabel : vacancy.hospitalName);

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, Shadows.card, pressed && { opacity: 0.94 }]}
    >
      <View style={styles.topRow}>
        <View style={styles.hospWrap}>
          <View style={[styles.avatar, masked && styles.avatarMasked]}>
            {masked ? (
              <Building2 size={20} color={PadmaColors.primaryTeal} />
            ) : (
              <Text style={styles.avatarText}>
                {shownHospitalName
                  .split(' ')
                  .slice(0, 2)
                  .map((w) => w[0])
                  .join('')}
              </Text>
            )}
          </View>
          <View style={{ flex: 1 }}>
            <View style={styles.hospNameRow}>
              <Text numberOfLines={1} style={styles.hospName}>
                {shownHospitalName}
              </Text>
              {vacancy.hospitalVerified ? (
                <CheckCircle2 size={14} color={PadmaColors.success} />
              ) : null}
            </View>
            <Text numberOfLines={2} style={styles.jobTitle}>
              {vacancy.jobTitle}
            </Text>
          </View>
        </View>

        {onToggleSave ? (
          <Pressable
            onPress={(e) => {
              e.stopPropagation();
              onToggleSave();
            }}
            hitSlop={10}
            style={[styles.saveBtn, saved && styles.saveBtnActive]}
          >
            <Bookmark
              size={17}
              color={saved ? PadmaColors.primaryTeal : PadmaColors.textSecondary}
              fill={saved ? PadmaColors.primaryTeal : 'transparent'}
            />
          </Pressable>
        ) : null}
      </View>

      <View style={styles.metaRow}>
        <View style={styles.metaItem}>
          <MapPin size={13} color={PadmaColors.textSecondary} />
          <Text style={styles.metaText}>{vacancy.city}</Text>
        </View>
        <Text style={styles.metaDot}>•</Text>
        <View style={styles.metaItem}>
          <Users size={13} color={PadmaColors.textSecondary} />
          <Text style={styles.metaText}>
            {vacancy.numberOfOpenings}{' '}
            {vacancy.numberOfOpenings === 1 ? 'Opening' : 'Openings'}
          </Text>
        </View>
      </View>

      <View style={styles.pillsRow}>
        <Badge
          label={vacancy.specialization}
          textColor={PadmaColors.primaryTeal}
          backgroundColor={PadmaColors.tealTint}
          borderColor={PadmaColors.border}
        />
        <Badge
          label={vacancy.employmentType}
          textColor={vacancy.employmentType === 'Locum' ? '#9A6B12' : PadmaColors.success}
          backgroundColor={
            vacancy.employmentType === 'Locum' ? '#FBF1D4' : PadmaColors.successBg
          }
          borderColor={
            vacancy.employmentType === 'Locum'
              ? PadmaColors.goldBorder
              : PadmaColors.successBorder
          }
        />
      </View>

      <View style={styles.footerRow}>
        <Text style={styles.salaryVal}>Up to {formatINR(vacancy.maximumSalary)} / month</Text>

        {onApply ? (
          <Pressable
            onPress={(e) => {
              e.stopPropagation();
              onApply();
            }}
            style={[styles.applyBtn, Boolean(appliedStatus) && styles.appliedBtn]}
          >
            <Text style={[styles.applyText, Boolean(appliedStatus) && styles.appliedText]}>
              {appliedStatus ?? 'Apply Now'}
            </Text>
          </Pressable>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: PadmaColors.white,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: PadmaColors.border,
    padding: Spacing.base,
    marginBottom: Spacing.md,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  hospWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: Spacing.sm,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: Radius.md,
    backgroundColor: PadmaColors.primaryTeal,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  avatarMasked: {
    backgroundColor: '#FBF1D4',
    borderWidth: 1,
    borderColor: PadmaColors.goldBorder,
  },
  avatarText: {
    ...Typography.bodySemiBold,
    color: PadmaColors.gold,
  },
  hospNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  hospName: {
    ...Typography.small,
    color: PadmaColors.textSecondary,
    flexShrink: 1,
  },
  jobTitle: {
    ...Typography.h3,
    color: PadmaColors.textPrimary,
    marginTop: 2,
  },
  saveBtn: {
    width: 34,
    height: 34,
    borderRadius: Radius.md,
    backgroundColor: PadmaColors.background,
    borderWidth: 1,
    borderColor: PadmaColors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtnActive: {
    backgroundColor: PadmaColors.tealTint,
    borderColor: PadmaColors.borderStrong,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaDot: {
    color: PadmaColors.textMuted,
  },
  metaText: {
    ...Typography.small,
    color: PadmaColors.textSecondary,
  },
  pillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: PadmaColors.background,
    gap: Spacing.sm,
  },
  salaryVal: {
    ...Typography.bodySemiBold,
    color: PadmaColors.textPrimary,
    fontSize: 14,
    flex: 1,
  },
  applyBtn: {
    backgroundColor: PadmaColors.primaryTeal,
    paddingHorizontal: Spacing.base,
    paddingVertical: 9,
    borderRadius: Radius.pill,
  },
  appliedBtn: {
    backgroundColor: PadmaColors.successBg,
    borderWidth: 1,
    borderColor: PadmaColors.successBorder,
  },
  applyText: {
    ...Typography.caption,
    color: PadmaColors.white,
    fontWeight: '700',
  },
  appliedText: {
    color: PadmaColors.success,
  },
});
