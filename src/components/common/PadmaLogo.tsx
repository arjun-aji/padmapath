import React from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { Image } from 'expo-image';

import { PadmaColors, Radius } from '@/theme/tokens';

interface PadmaLogoProps {
  variant?: 'wordmark' | 'emblem';
  width?: number;
  height?: number;
  style?: StyleProp<ViewStyle>;
}

/**
 * Official PadmaPath Logo renderer.
 * Uses the exact attached transparent PNG wordmark and emblem assets without distortion.
 */
export function PadmaLogo({
  variant = 'wordmark',
  width,
  height,
  style,
}: PadmaLogoProps) {
  if (variant === 'emblem') {
    const w = width ?? 48;
    const h = height ?? 42;
    return (
      <View style={[styles.emblemWrap, { width: w, height: h }, style]}>
        <Image
          source={require('@/assets/images/brand/padmapath-emblem.jpg')}
          style={{ width: w - 8, height: h - 8 }}
          contentFit="contain"
        />
      </View>
    );
  }

  const w = width ?? 240;
  const h = height ?? Math.round(w / 3);
  return (
    <View style={[styles.wordmarkWrap, { width: w, height: h }, style]}>
      <Image
        source={require('@/assets/images/brand/padmapath-logo.png')}
        style={{ width: w, height: h }}
        contentFit="contain"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  emblemWrap: {
    backgroundColor: PadmaColors.white,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: PadmaColors.goldBorder,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  wordmarkWrap: {
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
