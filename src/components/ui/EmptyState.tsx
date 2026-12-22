import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { PadmaColors, Radius, Spacing, Typography } from '@/theme/tokens';
import { Button } from './Button';

interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <View style={styles.container}>
      <View style={styles.iconWrap}>{icon}</View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.description}>{description}</Text>
      {actionLabel && onAction ? (
        <Button
          title={actionLabel}
          onPress={onAction}
          variant="primary"
          size="md"
          style={styles.button}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: PadmaColors.white,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: PadmaColors.border,
    padding: Spacing.xl,
    alignItems: 'center',
    marginVertical: Spacing.base,
  },
  iconWrap: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: PadmaColors.tealTint,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  title: {
    ...Typography.h3,
    color: PadmaColors.textPrimary,
    textAlign: 'center',
  },
  description: {
    ...Typography.body,
    color: PadmaColors.textSecondary,
    textAlign: 'center',
    marginTop: 6,
    maxWidth: 320,
  },
  button: {
    marginTop: Spacing.base,
    paddingHorizontal: Spacing.xl,
  },
});
