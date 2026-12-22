import React from 'react';
import { StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';

import { PadmaColors, Radius, Typography } from '@/theme/tokens';

interface BadgeProps {
  label: string;
  textColor?: string;
  backgroundColor?: string;
  borderColor?: string;
  icon?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

export function Badge({
  label,
  textColor = PadmaColors.primaryTeal,
  backgroundColor = PadmaColors.tealTint,
  borderColor = PadmaColors.borderStrong,
  icon,
  style,
}: BadgeProps) {
  return (
    <View style={[styles.badge, { backgroundColor, borderColor }, style]}>
      {icon ? <View style={styles.icon}>{icon}</View> : null}
      <Text numberOfLines={1} style={[styles.text, { color: textColor }]}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.pill,
    borderWidth: 1,
  },
  icon: {
    marginRight: 4,
  },
  text: {
    ...Typography.small,
    fontWeight: '600',
  },
});
