import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';

import { PadmaColors, Radius, Shadows, Spacing, Typography } from '@/theme/tokens';

type ButtonVariant = 'primary' | 'gold' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'success';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: React.ReactNode;
  iconRight?: React.ReactNode;
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}

const VARIANT_STYLES: Record<ButtonVariant, { container: ViewStyle; text: TextStyle }> = {
  primary: {
    container: {
      backgroundColor: PadmaColors.primaryTeal,
      borderColor: PadmaColors.primaryTeal,
      borderWidth: 1,
    },
    text: { color: PadmaColors.white },
  },
  gold: {
    container: {
      backgroundColor: PadmaColors.gold,
      borderColor: PadmaColors.gold,
      borderWidth: 1,
    },
    text: { color: PadmaColors.deepTeal },
  },
  secondary: {
    container: {
      backgroundColor: PadmaColors.tealTint,
      borderColor: PadmaColors.borderStrong,
      borderWidth: 1,
    },
    text: { color: PadmaColors.primaryTeal },
  },
  outline: {
    container: {
      backgroundColor: PadmaColors.white,
      borderColor: PadmaColors.borderStrong,
      borderWidth: 1,
    },
    text: { color: PadmaColors.textPrimary },
  },
  ghost: {
    container: {
      backgroundColor: 'transparent',
      borderColor: 'transparent',
      borderWidth: 1,
    },
    text: { color: PadmaColors.primaryTeal },
  },
  danger: {
    container: {
      backgroundColor: PadmaColors.errorBg,
      borderColor: PadmaColors.errorBorder,
      borderWidth: 1,
    },
    text: { color: PadmaColors.error },
  },
  success: {
    container: {
      backgroundColor: PadmaColors.success,
      borderColor: PadmaColors.success,
      borderWidth: 1,
    },
    text: { color: PadmaColors.white },
  },
};

const SIZE_STYLES: Record<ButtonSize, { height: number; paddingHorizontal: number; fontSize: number }> = {
  sm: { height: 38, paddingHorizontal: Spacing.md, fontSize: 13 },
  md: { height: 46, paddingHorizontal: Spacing.base, fontSize: 15 },
  lg: { height: 52, paddingHorizontal: Spacing.lg, fontSize: 15 },
};

export function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  icon,
  iconRight,
  disabled = false,
  loading = false,
  fullWidth = false,
  style,
  textStyle,
}: ButtonProps) {
  const v = VARIANT_STYLES[variant];
  const s = SIZE_STYLES[size];
  const isDisabled = disabled || loading;

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.base,
        v.container,
        variant === 'primary' || variant === 'gold' || variant === 'success' ? Shadows.soft : null,
        { height: s.height, paddingHorizontal: s.paddingHorizontal },
        fullWidth && styles.fullWidth,
        isDisabled && styles.disabled,
        pressed && !isDisabled && styles.pressed,
        style,
      ]}
      accessibilityRole="button"
      accessibilityLabel={title}
    >
      {loading ? (
        <ActivityIndicator size="small" color={v.text.color as string} />
      ) : (
        <View style={styles.content}>
          {icon ? <View style={styles.iconLeft}>{icon}</View> : null}
          <Text numberOfLines={1} style={[Typography.bodySemiBold, v.text, { fontSize: s.fontSize }, textStyle]}>
            {title}
          </Text>
          {iconRight ? <View style={styles.iconRight}>{iconRight}</View> : null}
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullWidth: {
    width: '100%',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconLeft: {
    marginRight: Spacing.sm,
  },
  iconRight: {
    marginLeft: Spacing.sm,
  },
  disabled: {
    opacity: 0.5,
  },
  pressed: {
    opacity: 0.86,
  },
});
