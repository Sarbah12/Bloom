import Feather from '@expo/vector-icons/Feather';
import { Linking, Pressable, StyleSheet, View } from 'react-native';

import { Card } from '@/components/ui/Card';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme/theme';
import { MIN_TOUCH } from '@/theme/tokens';

/** A plain bulleted list. */
export function Bullets({ items, color }: { items: string[]; color?: string }) {
  const { colors, space } = useTheme();
  return (
    <View style={{ gap: space.sm }}>
      {items.map((b) => (
        <View key={b} style={styles.row}>
          <Text
            variant="body"
            color={color ?? colors.primary}
            style={{ width: 20 }}
            accessibilityElementsHidden
            importantForAccessibility="no"
          >
            •
          </Text>
          <Text variant="body" color={color} style={styles.flex}>
            {b}
          </Text>
        </View>
      ))}
    </View>
  );
}

/** A card with a heading and a bulleted list. */
export function GuideCard({ heading, items, caption }: { heading: string; items: string[]; caption?: string }) {
  const { space } = useTheme();
  return (
    <Card style={{ marginTop: space.md }}>
      <Text variant="title3" heading>
        {heading}
      </Text>
      {caption ? (
        <Text variant="footnote" tone="muted" style={{ marginTop: 2 }}>
          {caption}
        </Text>
      ) : null}
      <View style={{ marginTop: space.md }}>
        <Bullets items={items} />
      </View>
    </Card>
  );
}

/** Danger signs, with a button to call 112. Always shown high on the pregnancy screen. */
export function GoNowCard({ items }: { items: string[] }) {
  const { colors, radii, space } = useTheme();
  return (
    <View
      testID="pregnancy-go-now"
      style={{ marginTop: space.lg, backgroundColor: colors.dangerSoft, borderRadius: radii.lg, padding: space.xl }}
    >
      <View style={[styles.row, { alignItems: 'center', gap: space.sm }]}>
        <Feather name="alert-triangle" size={20} color={colors.onDangerSoft} />
        <Text variant="title3" heading color={colors.onDangerSoft} style={styles.flex}>
          Go to a hospital now if you have
        </Text>
      </View>
      <View style={{ marginTop: space.md }}>
        <Bullets items={items} color={colors.onDangerSoft} />
      </View>
      <Pressable
        onPress={() => Linking.openURL('tel:112')}
        accessibilityRole="button"
        accessibilityLabel="Call 112, Ghana’s emergency number"
        style={({ pressed }) => [
          styles.call,
          { backgroundColor: colors.danger, borderRadius: radii.pill, marginTop: space.lg, opacity: pressed ? 0.85 : 1 },
        ]}
      >
        <Feather name="phone" size={18} color="#fff" />
        <Text variant="headline" color="#fff" style={{ marginLeft: space.sm }}>
          Call 112
        </Text>
      </Pressable>
      <Text variant="footnote" color={colors.onDangerSoft} align="center" style={{ marginTop: space.sm }}>
        Day or night. Don’t wait for your next visit.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row' },
  flex: { flex: 1 },
  call: { minHeight: MIN_TOUCH, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
});
