import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import { View } from 'react-native';

import { MonthCalendar } from '@/components/cycle/MonthCalendar';
import { MonthHeader } from '@/components/cycle/MonthHeader';
import { Button } from '@/components/ui/Button';
import { Segmented } from '@/components/ui/Controls';
import { Notice } from '@/components/ui/Feedback';
import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { addMonths, isISODate, monthOf, type ISODate } from '@/lib/cycle/dates';
import { activePeriods, useCycle, useData } from '@/lib/data/store';
import { useToday } from '@/lib/data/today';
import { formatDate } from '@/lib/format';
import { describeWeeks, dueDateFromLastPeriod, pregnancyStatus } from '@/lib/pregnancy/weeks';
import { useTheme } from '@/theme/theme';

type Basis = 'period' | 'due';

/** Set the due date, from the last period or a date the clinic gave. */
export default function DueDate() {
  const { data, actions } = useData();
  const { space } = useTheme();
  const today = useToday();
  const { analysis } = useCycle();
  const current = data.profile.journey?.dueDate;
  const latestPeriod = activePeriods(data)
    .map((p) => p.startDate)
    .sort()
    .pop();

  const [basis, setBasis] = useState<Basis>(current ? 'due' : 'period');
  const [periodStart, setPeriodStart] = useState<ISODate | null>(current ? null : (latestPeriod ?? null));
  const [due, setDue] = useState<ISODate | null>(current && isISODate(current) ? current : null);
  const [month, setMonth] = useState(monthOf(basis === 'due' ? (due ?? today) : (periodStart ?? today)));

  const dueDate = basis === 'due' ? due : periodStart ? dueDateFromLastPeriod(periodStart, analysis.stats.averageCycleLength) : null;
  const status = dueDate ? pregnancyStatus(dueDate, today) : null;
  const selected = basis === 'due' ? due : periodStart;

  const describe = useCallback(
    (date: ISODate) => ({
      period: date === selected ? ('logged' as const) : null,
      fertile: false,
      ovulation: false,
      phase: null,
      cycleDay: null,
      hasLog: false,
    }),
    [selected],
  );

  const switchBasis = (next: Basis) => {
    setBasis(next);
    setMonth(monthOf(next === 'due' ? (due ?? today) : (periodStart ?? today)));
  };

  const save = () => {
    if (!dueDate || !status) return;
    actions.updateProfile({ journey: { mode: 'pregnant', dueDate, updatedAt: new Date().toISOString() } });
    router.back();
  };

  return (
    <Screen
      nav="back"
      eyebrow="Pregnancy"
      title="When is your baby due?"
      subtitle="Choose the first day of your last period, or the due date your clinic gave you. You can change it later."
      testID="pregnancy-due-date"
      footer={<Button label="Save" size="lg" fullWidth disabled={!status} onPress={save} testID="pregnancy-due-save" />}
    >
      <Segmented<Basis>
        label="How to work out your due date"
        value={basis}
        onChange={switchBasis}
        options={[
          { value: 'period', label: 'Last period' },
          { value: 'due', label: 'Due date' },
        ]}
      />
      <View style={{ marginTop: space.xl }}>
        <MonthHeader
          month={month}
          onChange={setMonth}
          minMonth={basis === 'due' ? monthOf(today) : addMonths(monthOf(today), -10)}
          maxMonth={basis === 'due' ? addMonths(monthOf(today), 10) : monthOf(today)}
        />
        <MonthCalendar
          month={month}
          weekStartsOn={data.preferences.weekStartsOn}
          today={today}
          selected={selected}
          disableFuture={basis === 'period'}
          showFertility={false}
          onSelect={basis === 'due' ? setDue : setPeriodStart}
          describe={describe}
        />
      </View>

      <View style={{ marginTop: space.xl }} accessibilityLiveRegion="polite">
        {status ? (
          <Notice tone="privacy" title={`Due ${formatDate(status.dueDate, 'long')}`}>
            {`You are ${describeWeeks(status.week, status.day)} pregnant today. Your clinic’s scan date is the most accurate, so use that once you have it.`}
          </Notice>
        ) : selected ? (
          <Notice tone="care">That date doesn’t match a pregnancy of up to 42 weeks today. Please check it and try again.</Notice>
        ) : (
          <Text variant="callout" tone="muted" align="center">
            {basis === 'period' ? 'Tap the first day of your last period.' : 'Tap your due date.'}
          </Text>
        )}
      </View>
    </Screen>
  );
}
