import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CheckCircle2, X } from 'lucide-react-native';

import { usePadmaPath } from '@/context/PadmaPathContext';
import { PadmaColors, Radius, Shadows, Spacing, Typography } from '@/theme/tokens';

export function ToastOverlay() {
  const { toast, clearToast } = usePadmaPath();
  const insets = useSafeAreaInsets();

  if (!toast) return null;

  return (
    <View
      pointerEvents="box-none"
      style={[styles.wrapper, { bottom: Math.max(insets.bottom + 72, 84) }]}
    >
      <View style={[styles.pill, Shadows.elevated]}>
        <CheckCircle2 size={17} color={PadmaColors.gold} />
        <Text numberOfLines={2} style={styles.text}>
          {toast}
        </Text>
        <Pressable onPress={clearToast} hitSlop={8}>
          <X size={15} color={PadmaColors.lightGold} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: Spacing.base,
    right: Spacing.base,
    alignItems: 'center',
    zIndex: 999,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: PadmaColors.deepTeal,
    borderWidth: 1,
    borderColor: PadmaColors.gold,
    paddingHorizontal: Spacing.base,
    paddingVertical: 11,
    borderRadius: Radius.pill,
    maxWidth: 480,
  },
  text: {
    ...Typography.caption,
    color: PadmaColors.white,
    fontWeight: '600',
    flexShrink: 1,
  },
});
