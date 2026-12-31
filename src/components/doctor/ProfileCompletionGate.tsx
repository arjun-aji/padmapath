import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { AlertCircle, ArrowRight, Lock } from 'lucide-react-native';

import { Button } from '@/components/ui/Button';
import { PadmaColors, Radius, Shadows, Spacing, Typography } from '@/theme/tokens';
import { DoctorProfileGate } from '@/utils/formatters';

interface ProfileCompletionGateProps {
  gate: DoctorProfileGate;
  compact?: boolean;
}

export function ProfileCompletionGate({ gate, compact = false }: ProfileCompletionGateProps) {
  const router = useRouter();

  return (
    <View style={[styles.card, Shadows.card, compact && styles.cardCompact]}>
      <View style={styles.headerRow}>
        <View style={styles.lockBadge}>
          <Lock size={20} color={PadmaColors.primaryTeal} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>Complete Full Profile to View Vacancies</Text>
          <Text style={styles.subtitle}>
            Verified hospitals require your complete clinical profile before browsing or applying.
          </Text>
        </View>
      </View>

      <View style={styles.progressWrap}>
        <View style={styles.progressLabels}>
          <Text style={styles.progressLabel}>Profile Completion</Text>
          <Text style={styles.progressPct}>{gate.percent}%</Text>
        </View>
        <View style={styles.track}>
          <View style={[styles.fill, { width: `${gate.percent}%` }]} />
        </View>
      </View>

      <View style={styles.missingBox}>
        <View style={styles.missingTitleRow}>
          <AlertCircle size={15} color="#B43C38" />
          <Text style={styles.missingHeading}>Essential Requirements Remaining</Text>
        </View>
        <View style={styles.missingList}>
          {gate.missingEssentials.map((item) => (
            <View key={item.key} style={styles.missingItem}>
              <Text style={styles.missingItemLabel}>• {item.label}</Text>
              <Text style={styles.missingItemHint}>{item.hint}</Text>
            </View>
          ))}
        </View>
      </View>

      <Button
        title="Complete Profile Now"
        onPress={() => router.push('/(doctor)/profile')}
        variant="primary"
        size={compact ? 'md' : 'lg'}
        fullWidth
        icon={<ArrowRight size={17} color={PadmaColors.white} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: PadmaColors.white,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: PadmaColors.border,
    padding: Spacing.lg,
    gap: Spacing.base,
  },
  cardCompact: {
    padding: Spacing.base,
    gap: Spacing.md,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  lockBadge: {
    width: 44,
    height: 44,
    borderRadius: Radius.lg,
    backgroundColor: PadmaColors.goldTint,
    borderWidth: 1,
    borderColor: PadmaColors.goldBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    ...Typography.h3,
    color: PadmaColors.textPrimary,
  },
  subtitle: {
    ...Typography.small,
    color: PadmaColors.textSecondary,
    marginTop: 2,
  },
  progressWrap: {
    backgroundColor: PadmaColors.surfaceAlt,
    borderRadius: Radius.md,
    padding: Spacing.md,
  },
  progressLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  progressLabel: {
    ...Typography.caption,
    color: PadmaColors.textSecondary,
    fontWeight: '600',
  },
  progressPct: {
    ...Typography.caption,
    color: PadmaColors.primaryTeal,
    fontWeight: '800',
  },
  track: {
    height: 8,
    backgroundColor: PadmaColors.border,
    borderRadius: Radius.pill,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    backgroundColor: PadmaColors.primaryTeal,
    borderRadius: Radius.pill,
  },
  missingBox: {
    backgroundColor: '#FEF4F3',
    borderWidth: 1,
    borderColor: '#F3C7C5',
    borderRadius: Radius.md,
    padding: Spacing.md,
    gap: Spacing.xs,
  },
  missingTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  missingHeading: {
    ...Typography.caption,
    color: '#B43C38',
    fontWeight: '700',
  },
  missingList: {
    gap: 4,
    marginTop: 4,
  },
  missingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 4,
  },
  missingItemLabel: {
    ...Typography.small,
    color: '#8E2824',
    fontWeight: '600',
  },
  missingItemHint: {
    ...Typography.micro,
    color: PadmaColors.textSecondary,
  },
});
