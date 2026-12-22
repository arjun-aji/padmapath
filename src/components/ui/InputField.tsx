import React, { useState } from 'react';
import {
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
} from 'react-native';
import { Eye, EyeOff } from 'lucide-react-native';

import { PadmaColors, Radius, Spacing, Typography } from '@/theme/tokens';

interface InputFieldProps extends TextInputProps {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  isPassword?: boolean;
  containerStyle?: StyleProp<ViewStyle>;
}

export function InputField({
  label,
  error,
  helperText,
  leftIcon,
  rightIcon,
  isPassword = false,
  containerStyle,
  multiline,
  style,
  ...rest
}: InputFieldProps) {
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(isPassword);

  return (
    <View style={[styles.wrapper, containerStyle]}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <View
        style={[
          styles.inputBox,
          multiline && styles.multilineBox,
          focused && styles.focusedBox,
          Boolean(error) && styles.errorBox,
        ]}
      >
        {leftIcon ? <View style={styles.leftIcon}>{leftIcon}</View> : null}
        <TextInput
          placeholderTextColor={PadmaColors.textMuted}
          secureTextEntry={isPassword ? hidden : rest.secureTextEntry}
          multiline={multiline}
          onFocus={(e) => {
            setFocused(true);
            rest.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            rest.onBlur?.(e);
          }}
          style={[styles.input, multiline && styles.multilineInput, style]}
          {...rest}
        />
        {isPassword ? (
          <Pressable
            onPress={() => setHidden((prev) => !prev)}
            hitSlop={10}
            style={styles.rightIcon}
            accessibilityLabel={hidden ? 'Show password' : 'Hide password'}
          >
            {hidden ? (
              <Eye size={18} color={PadmaColors.textSecondary} />
            ) : (
              <EyeOff size={18} color={PadmaColors.textSecondary} />
            )}
          </Pressable>
        ) : rightIcon ? (
          <View style={styles.rightIcon}>{rightIcon}</View>
        ) : null}
      </View>
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
      {!error && helperText ? <Text style={styles.helperText}>{helperText}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: Spacing.base,
  },
  label: {
    ...Typography.caption,
    color: PadmaColors.textPrimary,
    marginBottom: 6,
    fontWeight: '600',
  },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: PadmaColors.white,
    borderWidth: 1.2,
    borderColor: PadmaColors.border,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    minHeight: 46,
  },
  multilineBox: {
    alignItems: 'flex-start',
    paddingVertical: Spacing.sm,
    minHeight: 96,
  },
  focusedBox: {
    borderColor: PadmaColors.primaryTeal,
  },
  errorBox: {
    borderColor: PadmaColors.error,
    backgroundColor: '#FFFDFD',
  },
  leftIcon: {
    marginRight: Spacing.sm,
  },
  rightIcon: {
    marginLeft: Spacing.sm,
  },
  input: {
    flex: 1,
    ...Typography.body,
    color: PadmaColors.textPrimary,
    paddingVertical: 9,
  },
  multilineInput: {
    textAlignVertical: 'top',
    paddingTop: 4,
    minHeight: 80,
  },
  errorText: {
    ...Typography.small,
    color: PadmaColors.error,
    marginTop: 4,
  },
  helperText: {
    ...Typography.small,
    color: PadmaColors.textSecondary,
    marginTop: 4,
  },
});
