import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { PadmaColors, Radius, Shadows, Spacing, Typography } from '@/theme/tokens';

export interface BarDatum {
  label: string;
  value: number;
  displayValue?: string;
  color?: string;
}

interface BarChartCardProps {
  title: string;
  subtitle?: string;
  data: BarDatum[];
  accentColor?: string;
}

export function BarChartCard({
  title,
  subtitle,
  data,
  accentColor = PadmaColors.primaryTeal,
}: BarChartCardProps) {
  const maxVal = Math.max(1, ...data.map((d) => d.value));

  return (
    <View style={[styles.card, Shadows.soft]}>
      <Text style={styles.title}>{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}

      <View style={styles.barsContainer}>
        {data.map((item) => {
          const pct = Math.max(8, Math.round((item.value / maxVal) * 100));
          return (
            <View key={item.label} style={styles.barCol}>
              <Text style={styles.valLabel}>
                {item.displayValue ?? item.value}
              </Text>
              <View style={styles.track}>
                <View
                  style={[
                    styles.fill,
                    {
                      height: `${pct}%`,
                      backgroundColor: item.color ?? accentColor,
                    },
                  ]}
                />
              </View>
              <Text numberOfLines={1} style={styles.axisLabel}>
                {item.label}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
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
  title: {
    ...Typography.h3,
    color: PadmaColors.textPrimary,
  },
  subtitle: {
    ...Typography.small,
    color: PadmaColors.textSecondary,
    marginTop: 2,
    marginBottom: Spacing.base,
  },
  barsContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 150,
    gap: Spacing.sm,
    paddingTop: Spacing.sm,
  },
  barCol: {
    flex: 1,
    alignItems: 'center',
    height: '100%',
  },
  valLabel: {
    ...Typography.micro,
    color: PadmaColors.textSecondary,
    marginBottom: 4,
  },
  track: {
    flex: 1,
    width: '72%',
    maxWidth: 34,
    backgroundColor: PadmaColors.tealSurface,
    borderRadius: Radius.sm,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  fill: {
    width: '100%',
    borderRadius: Radius.sm,
  },
  axisLabel: {
    ...Typography.micro,
    color: PadmaColors.textPrimary,
    marginTop: 6,
  },
});
