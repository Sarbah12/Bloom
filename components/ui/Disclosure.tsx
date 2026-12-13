import Feather from '@expo/vector-icons/Feather';
import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { useTheme } from '@/theme/theme';
import { MIN_TOUCH } from '@/theme/tokens';

import { Text } from './Text';

/** A section that stays folded until tapped, so screens open short. */
export function Disclosure({
  title,
  children,
  initiallyOpen = false,
  testID,
}: {
  title: string;
  children: ReactNode;
  initiallyOpen?: boolean;
  testID?: string;
}) {
  const { colors, space } = useTheme();
  const [open, setOpen] = useState(initiallyOpen);
  return (
    <View style={{ marginTop: space.lg }}>
      <Pressable
        onPress={() => setOpen(!open)}
        accessibilityRole="button"
        accessibilityLabel={title}
        accessibilityState={{ expanded: open }}
        style={styles.row}
        testID={testID}
      >
        <Text variant="title3" style={styles.flex}>
          {title}
        </Text>
        <Feather name={open ? 'chevron-up' : 'chevron-down'} size={20} color={colors.inkMuted} />
      </Pressable>
      {open ? <View style={{ marginTop: space.sm }}>{children}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', minHeight: MIN_TOUCH },
  flex: { flex: 1 },
});
