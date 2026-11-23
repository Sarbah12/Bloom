import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { useTheme } from '@/theme/theme';

/**
 * Flat feature card (no gradient, by design).
 * `hero`: the solid deep berry card that holds the one number that matters
 * most on a screen. Text inside uses `onHero` / `onHeroMuted`.
 * `tint`: a soft blush card with a hairline border for supporting figures.
 * Text uses `ink`.
 */
export function GradientCard({
  variant = 'hero',
  children,
  onPress,
  accessibilityLabel,
  accessibilityHint,
  style,
  testID,
}: {
  variant?: 'hero' | 'tint';
  children: ReactNode;
  onPress?: () => void;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}) {
  const { colors, radii, space, elevation } = useTheme();
  const hero = variant === 'hero';

  const body = (
    <View
      style={[
        styles.fill,
        {
          borderRadius: radii.lg,
          padding: space.xl,
          backgroundColor: hero ? colors.heroStart : colors.tintStart,
          borderWidth: hero ? 0 : StyleSheet.hairlineWidth,
          borderColor: colors.border,
        },
      ]}
    >
      {children}
    </View>
  );

  const frame: ViewStyle = {
    borderRadius: radii.lg,
    shadowColor: colors.shadow,
    ...(hero ? elevation.card : {}),
  };

  if (!onPress) {
    return (
      <View testID={testID} style={[frame, style]} accessible={!!accessibilityLabel} accessibilityLabel={accessibilityLabel}>
        {body}
      </View>
    );
  }
  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
      style={({ pressed }) => [frame, { opacity: pressed ? 0.9 : 1 }, style]}
    >
      {body}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fill: { overflow: 'hidden' },
});
