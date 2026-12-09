import Feather from '@expo/vector-icons/Feather';
import { router } from 'expo-router';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { GradientCard } from '@/components/ui/GradientCard';
import { Text } from '@/components/ui/Text';
import { TRIMESTERS } from '@/lib/content/pregnancy';
import { isISODate } from '@/lib/cycle/dates';
import { useData } from '@/lib/data/store';
import { useToday } from '@/lib/data/today';
import { formatDate, plural } from '@/lib/format';
import { describeWeeks, pregnancyStatus, type PregnancyStatus } from '@/lib/pregnancy/weeks';
import { useTheme } from '@/theme/theme';

/** Today's pregnancy status, or null when not pregnant or no usable due date. */
export function usePregnancy(): PregnancyStatus | null {
  const { data } = useData();
  const today = useToday();
  const j = data.profile.journey;
  if (j?.mode !== 'pregnant' || !j.dueDate || !isISODate(j.dueDate)) return null;
  return pregnancyStatus(j.dueDate, today);
}

/**
 * The Today screen's way into pregnancy guidance. Pregnant: a hero card with
 * the week (it replaces the period card). Trying to conceive, or the goal was
 * picked in onboarding: a small card. Otherwise nothing.
 */
export function JourneyCard({ style }: { style?: StyleProp<ViewStyle> }) {
  const { data } = useData();
  const { colors, space } = useTheme();
  const status = usePregnancy();
  const journey = data.profile.journey;
  const open = () => router.push('/pregnancy');

  if (status) {
    const toGo =
      status.daysToGo > 0
        ? `${plural(status.daysToGo, 'day')} to go`
        : status.daysToGo === 0
          ? 'Due today'
          : `${plural(-status.daysToGo, 'day')} past your due date`;
    return (
      <GradientCard
        onPress={open}
        style={style}
        accessibilityLabel={`Your pregnancy: ${describeWeeks(status.week, status.day)}. ${TRIMESTERS[status.trimester - 1].title}. ${toGo}.`}
        accessibilityHint="Opens tips, antenatal visits and when to go to hospital"
        testID="home-pregnancy"
      >
        <Text variant="eyebrow" color={colors.onHeroMuted}>
          Your pregnancy · {TRIMESTERS[status.trimester - 1].title}
        </Text>
        <Text variant="display" color={colors.onHero} style={{ marginTop: space.sm }}>
          {describeWeeks(status.week, status.day)}
        </Text>
        <View style={[styles.row, { marginTop: space.sm }]}>
          <Text variant="callout" color={colors.onHeroMuted} style={styles.flex}>
            Due {formatDate(status.dueDate, 'long')} · {toGo}
          </Text>
          <View style={[styles.arrow, { backgroundColor: colors.onHero }]}>
            <Feather name="arrow-right" size={16} color={colors.heroStart} />
          </View>
        </View>
      </GradientCard>
    );
  }

  const pregnantNoDate = journey?.mode === 'pregnant';
  const conceive = journey?.mode === 'conceive' || (!journey && data.profile.goals.includes('conceive'));
  if (!pregnantNoDate && !conceive) return null;

  return (
    <GradientCard
      variant="tint"
      onPress={open}
      style={style}
      accessibilityLabel={pregnantNoDate ? 'Your pregnancy. Add your due date.' : 'Trying to conceive. Tips and when to see a doctor.'}
      testID="home-journey"
    >
      <View style={[styles.row, { gap: space.md }]}>
        <View style={[styles.icon, { backgroundColor: colors.surface }]}>
          <Feather name={pregnantNoDate ? 'heart' : 'sun'} size={20} color={colors.primary} />
        </View>
        <View style={styles.flex}>
          <Text variant="title3">{pregnantNoDate ? 'Your pregnancy' : 'Trying to conceive'}</Text>
          <Text variant="callout" tone="muted" style={{ marginTop: 2 }}>
            {pregnantNoDate ? 'Add your due date to see your week and tips.' : 'How to prepare, timing, and when to see a doctor.'}
          </Text>
        </View>
        <Feather name="chevron-right" size={20} color={colors.inkMuted} />
      </View>
    </GradientCard>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  flex: { flex: 1 },
  icon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  arrow: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
});
