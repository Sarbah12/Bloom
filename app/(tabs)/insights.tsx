import Feather from '@expo/vector-icons/Feather';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { CycleHistoryChart } from '@/components/cycle/CycleHistoryChart';
import { CycleRing } from '@/components/cycle/CycleRing';
import { FindingCard } from '@/components/insights/FindingCard';
import { TrendChart } from '@/components/insights/TrendChart';
import { Chip, ChipGroup } from '@/components/ui/Chip';
import { GradientCard } from '@/components/ui/GradientCard';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Segmented } from '@/components/ui/Controls';
import { EmptyState, Notice, SectionHeader, StatTile } from '@/components/ui/Feedback';
import { Disclosure } from '@/components/ui/Disclosure';
import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { CONFIDENCE_LABEL, describePattern, PATTERN_DISCLAIMER, TIMING_PHASE } from '@/lib/content/insights';
import { CONTRACEPTION_DISCLAIMER, PHASES } from '@/lib/content/phases';
import { findChanges, findDeviations } from '@/lib/cycle/changes';
import { lifestyleByWindow, lifestyleNotes } from '@/lib/cycle/lifestyle';
import { byCycleDay, byMonth, peakDays, topTrendKeys, type TrendKey } from '@/lib/cycle/trends';
import { addDays, formatParts } from '@/lib/cycle/dates';
import type { Phase } from '@/lib/cycle/engine';
import { findPatterns, summarizeRange } from '@/lib/cycle/patterns';
import { moodLabel, symptomLabel } from '@/lib/data/catalog';
import { useCycle, useData } from '@/lib/data/store';
import { formatDate, formatRange, plural } from '@/lib/format';
import { formatHours } from '@/lib/units';
import { useTheme } from '@/theme/theme';

export default function Insights() {
  const { data } = useData();
  const { analysis, today } = useCycle();
  const { colors, space } = useTheme();
  const [period, setPeriod] = useState<'month' | 'year'>('month');
  const [trendPick, setTrendPick] = useState<string>();
  const [trendMode, setTrendMode] = useState<'cycleDay' | 'month'>('cycleDay');
  const entries = useMemo(() => Object.values(data.days), [data.days]);
  const patterns = useMemo(() => findPatterns(entries, analysis), [entries, analysis]);
  const changes = useMemo(() => findChanges(analysis, entries, today, symptomLabel), [analysis, entries, today]);
  const trendKeys = useMemo(() => topTrendKeys(entries), [entries]);
  const trend: TrendKey | undefined = trendKeys.find((k) => `${k.kind}:${k.key}` === trendPick) ?? trendKeys[0];
  const trendBuckets = useMemo(
    () => (trend ? (trendMode === 'cycleDay' ? byCycleDay(entries, analysis.episodes, trend) : byMonth(entries, trend, today)) : []),
    [trend, trendMode, entries, analysis.episodes, today],
  );
  const trendName = trend ? (trend.kind === 'symptom' ? symptomLabel(trend.key) : `Feeling ${moodLabel(trend.key).toLowerCase()}`) : '';
  const peak = trend && trendMode === 'cycleDay' ? peakDays(trendBuckets) : null;
  const life = useMemo(() => {
    const recent = entries.filter((d) => d.date > addDays(today, -30));
    const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
    return {
      sleep: mean(recent.map((d) => d.sleepHours).filter((n): n is number => n !== undefined)),
      water: mean(recent.map((d) => d.water).filter((n): n is number => n !== undefined)),
      active: recent.filter((d) => d.exercise && d.exercise !== 'none').length,
      activityLogged: recent.filter((d) => d.exercise).length,
      notes: lifestyleNotes(lifestyleByWindow(entries, analysis.episodes)),
    };
  }, [entries, analysis.episodes, today]);
  const deviations = useMemo(() => findDeviations(analysis, entries, today, (d) => formatDate(d)), [analysis, entries, today]);

  const [y, m] = today.split('-').map(Number);
  const from = period === 'month' ? formatParts(y, m, 1) : formatParts(y, 1, 1);
  const report = summarizeRange(entries, analysis, from, today);
  const stats = analysis.stats;
  const upcoming = analysis.projections.find((p) => p.fertileEnd >= today);
  const ovuDay = Math.max(stats.averagePeriodLength + 2, stats.averageCycleLength - 14);
  const phaseDays: { phase: Phase; days: number }[] = [
    { phase: 'menstrual', days: stats.averagePeriodLength },
    { phase: 'follicular', days: Math.max(0, ovuDay - 2 - stats.averagePeriodLength) },
    { phase: 'ovulatory', days: 3 },
    { phase: 'luteal', days: Math.max(0, stats.averageCycleLength - (ovuDay + 1)) },
  ];

  if (!analysis.hasHistory) {
    return (
      <Screen withTabBar title="Insights" testID="insights">
        <EmptyState
          icon="bar-chart-2"
          title="Insights grow with your history"
          body="Log two or three periods and Bloom will show your average cycle, how regular you are, and when symptoms tend to appear."
          action={<Button label="Go to calendar" variant="soft" onPress={() => router.push('/(tabs)/calendar')} />}
        />
      </Screen>
    );
  }

  return (
    <Screen withTabBar title="Insights" subtitle="What your logs say about your cycle. Estimates, not diagnoses." overlap testID="insights">
      <Card>
        <Text variant="title3">Your average cycle</Text>
        <Text variant="footnote" tone="muted" style={{ marginTop: 2, marginBottom: space.lg }}>
          {CONFIDENCE_LABEL[analysis.confidence]}
          {stats.basis === 'history' ? ` · last ${plural(stats.countedCycles, 'cycle')}` : ''}
        </Text>
        <View style={[styles.phaseRow, { gap: space.lg, alignItems: 'center' }]}>
          <CycleRing
            size={132}
            cycleLength={stats.averageCycleLength}
            periodLength={stats.averagePeriodLength}
            ovulationDay={ovuDay}
            cycleDay={analysis.today?.cycleDay ?? 1}
            accessibilityLabel={`Average cycle of ${stats.averageCycleLength} days`}
          >
            <Text variant="title1">{stats.averageCycleLength}</Text>
            <Text variant="caption" tone="muted">
              days
            </Text>
          </CycleRing>
          <View style={[styles.flex, { gap: space.sm }]}>
            {phaseDays.map((p) => (
              <View
                key={p.phase}
                style={[styles.phaseRow, { alignItems: 'center', gap: space.sm }]}
                accessible
                accessibilityLabel={`${PHASES[p.phase].short}: about ${plural(p.days, 'day')}`}
              >
                <View style={[styles.square, { backgroundColor: colors.phase[p.phase].solid }]} />
                <Text variant="callout" style={styles.flex}>
                  {PHASES[p.phase].short}
                </Text>
                <Text variant="headline">{p.days}d</Text>
              </View>
            ))}
          </View>
        </View>
      </Card>
      <View style={{ height: space.lg }} />
      <View style={[styles.grid, { gap: space.md }]}>
        <StatTile label="Avg. period" value={`${stats.averagePeriodLength} days`} caption="Bleeding days" />
        <StatTile
          label="Variation"
          value={stats.variation === null ? '—' : `${stats.variation} days`}
          caption={stats.variation === null ? 'Needs 2+ cycles' : 'Shortest to longest'}
        />
      </View>

      {analysis.cycles.length ? (
        <>
          <SectionHeader title="Cycle history" />
          <Card>
            <CycleHistoryChart cycles={analysis.cycles} />
          </Card>
        </>
      ) : null}

      {changes.length ? (
        <>
          <SectionHeader title="What’s changed" />
          <View style={{ gap: space.md }} testID="changes">
            {changes.map((f) => (
              <FindingCard key={f.id} finding={f} />
            ))}
          </View>
        </>
      ) : null}

      {deviations.length ? (
        <>
          <SectionHeader title="Compared with your usual" />
          <View style={{ gap: space.md }} testID="deviations">
            {deviations.map((f) => (
              <FindingCard key={f.id} finding={f} />
            ))}
          </View>
        </>
      ) : null}

      {analysis.notices.length ? (
        <>
          <SectionHeader title="Worth knowing" />
          <View style={{ gap: space.md }}>
            {analysis.notices.map((n) => (
              <Notice key={n.id} tone={n.level === 'care' ? 'care' : 'info'} title={n.title}>
                {n.body}
              </Notice>
            ))}
          </View>
        </>
      ) : null}

      <SectionHeader title="Your patterns" />
      {patterns.length ? (
        <>
          <Card padded={false}>
            {patterns.slice(0, 6).map((p, i, shown) => {
              const d = describePattern(p);
              return (
                <View
                  key={`${p.kind}:${p.key}`}
                  accessible
                  accessibilityLabel={`${d.name}. ${d.when}. ${d.evidence}.`}
                  style={[
                    styles.patternRow,
                    {
                      padding: space.lg,
                      gap: space.md,
                      borderBottomWidth: i < shown.length - 1 ? StyleSheet.hairlineWidth : 0,
                      borderBottomColor: colors.border,
                    },
                  ]}
                >
                  <View style={[styles.patternDot, { backgroundColor: colors.phase[TIMING_PHASE[p.timing]].solid }]} />
                  <View style={styles.flex}>
                    <Text variant="headline">{d.name}</Text>
                    <Text variant="callout" tone="muted">
                      {d.when}
                    </Text>
                    <Text variant="caption" tone="subtle" style={{ marginTop: 2 }}>
                      {d.evidence}
                    </Text>
                  </View>
                </View>
              );
            })}
          </Card>
          <Text variant="footnote" tone="muted" style={{ marginTop: space.sm }}>
            {PATTERN_DISCLAIMER}
          </Text>
        </>
      ) : (
        <Text variant="callout" tone="muted">
          When a symptom or mood shows up at the same point in two cycles, you’ll see it here.
        </Text>
      )}

      {trend ? (
        <Disclosure title="Symptom trends" testID="trends-toggle">
          <Card testID="trends">
            <ChipGroup scroll>
              {trendKeys.map((k) => {
                const id = `${k.kind}:${k.key}`;
                return (
                  <Chip
                    key={id}
                    role="radio"
                    label={k.kind === 'symptom' ? symptomLabel(k.key) : moodLabel(k.key)}
                    selected={trend === k}
                    onPress={() => setTrendPick(id)}
                  />
                );
              })}
            </ChipGroup>
            <View style={{ marginTop: space.md }}>
              <Segmented
                label="Show trend"
                options={[
                  { value: 'cycleDay', label: 'By cycle day' },
                  { value: 'month', label: 'By month' },
                ]}
                value={trendMode}
                onChange={setTrendMode}
              />
            </View>
            <Text variant="headline" style={{ marginTop: space.lg }}>
              {trendName}
            </Text>
            <Text variant="footnote" tone="muted" style={{ marginBottom: space.sm }}>
              {trendMode === 'cycleDay'
                ? peak
                  ? `Most often on day${peak.from === peak.to ? ` ${peak.from}` : `s ${peak.from}–${peak.to}`} of your cycle`
                  : 'Share of check-ins on each day of your cycle'
                : 'Share of check-ins each month'}
            </Text>
            <TrendChart
              buckets={trendBuckets}
              mode={trendMode}
              name={trendName}
              color={trend.kind === 'symptom' ? colors.primary : colors.phase.luteal.solid}
            />
            <Text variant="caption" tone="muted" style={{ marginTop: space.sm }}>
              {trendMode === 'cycleDay' ? 'Day 1 is the first day of your period.' : 'Last 6 months.'} Taller bars mean it happened more
              often.
            </Text>
          </Card>
        </Disclosure>
      ) : null}

      {life.sleep !== null || life.water !== null || life.activityLogged ? (
        <Disclosure title="Body & lifestyle">
          <View style={[styles.lifeRow, { gap: space.md }]}>
            <View style={styles.flex}>
              <StatTile
                label="Sleep"
                value={life.sleep !== null ? formatHours(Math.round(life.sleep * 2) / 2) : '—'}
                caption="30-day average"
              />
            </View>
            <View style={styles.flex}>
              <StatTile label="Water" value={life.water !== null ? `${Math.round(life.water * 10) / 10}` : '—'} caption="Glasses a day" />
            </View>
          </View>
          <View style={{ marginTop: space.md }}>
            <StatTile
              label="Active days"
              value={life.activityLogged ? `${life.active} of ${life.activityLogged}` : '—'}
              caption="Last 30 days"
            />
          </View>
          {life.notes.length ? (
            <Card style={{ marginTop: space.md }}>
              <Text variant="headline">Across your cycle</Text>
              <View style={{ gap: space.sm, marginTop: space.sm }}>
                {life.notes.map((n) => (
                  <Text key={n} variant="callout" tone="muted">
                    {n}
                  </Text>
                ))}
              </View>
            </Card>
          ) : null}
        </Disclosure>
      ) : null}

      <GradientCard
        variant="tint"
        style={{ marginTop: space.xl }}
        onPress={() => router.push('/report')}
        accessibilityLabel="Doctor visit report. Create a PDF summary to share at an appointment."
        testID="insights-report"
      >
        <View style={[styles.lifeRow, { alignItems: 'center', gap: space.md }]}>
          <View style={styles.flex}>
            <Text variant="headline">Doctor visit report</Text>
          </View>
          <Feather name="chevron-right" size={20} color={colors.inkMuted} />
        </View>
      </GradientCard>

      <Disclosure title="Monthly and yearly totals" testID="insights-totals">
        <Segmented
          label="Report period"
          options={[
            { value: 'month', label: 'This month' },
            { value: 'year', label: 'This year' },
          ]}
          value={period}
          onChange={setPeriod}
        />
        <Card style={{ marginTop: space.md }}>
          <Text variant="footnote" tone="muted">
            {formatRange(from, today)}
          </Text>
          <View style={[styles.grid, { gap: space.md, marginTop: space.md }]}>
            <View style={styles.flex}>
              <Text variant="title1">{report.periodsStarted}</Text>
              <Text variant="footnote" tone="muted">
                {report.periodsStarted === 1 ? 'period started' : 'periods started'}
              </Text>
            </View>
            <View style={styles.flex}>
              <Text variant="title1">{report.checkIns}</Text>
              <Text variant="footnote" tone="muted">
                {report.checkIns === 1 ? 'day logged' : 'days logged'}
              </Text>
            </View>
          </View>
          {report.topSymptoms.length ? (
            <Text variant="callout" style={{ marginTop: space.md }}>
              Most logged symptoms: {report.topSymptoms.map((s) => `${symptomLabel(s.key)} (${s.count})`).join(', ')}
            </Text>
          ) : null}
          {report.topMoods.length ? (
            <Text variant="callout" style={{ marginTop: space.xs }}>
              Most logged moods: {report.topMoods.map((s) => `${moodLabel(s.key)} (${s.count})`).join(', ')}
            </Text>
          ) : null}
        </Card>
      </Disclosure>

      {data.preferences.showFertility && upcoming ? (
        <>
          <SectionHeader title="Fertility estimates" />
          <Card background={colors.phase.ovulatory.soft}>
            <Text variant="eyebrow" color={colors.phase.ovulatory.onSoft}>
              {upcoming.fertileStart <= today ? 'Current fertile window (est.)' : 'Next fertile window (est.)'}
            </Text>
            <Text variant="title2" color={colors.phase.ovulatory.onSoft} style={{ marginTop: space.xs }}>
              {formatRange(upcoming.fertileStart, upcoming.fertileEnd)}
            </Text>
            <Text variant="callout" color={colors.phase.ovulatory.onSoft} style={{ marginTop: space.xs }}>
              Estimated ovulation around {formatDate(upcoming.ovulation)}
            </Text>
            <Text variant="footnote" color={colors.phase.ovulatory.onSoft} style={{ marginTop: space.md }}>
              {CONTRACEPTION_DISCLAIMER}
            </Text>
          </Card>
        </>
      ) : null}

      <Disclosure title="The four phases">
        <View style={{ gap: space.md }}>
          {(Object.keys(PHASES) as Phase[]).map((phase) => (
            <View key={phase} style={[styles.phaseRow, { gap: space.md }]}>
              <View style={[styles.swatch, { backgroundColor: colors.phase[phase].solid }]} />
              <View style={styles.flex}>
                <Text variant="headline">{PHASES[phase].label}</Text>
                <Text variant="callout" tone="muted">
                  {PHASES[phase].body}
                </Text>
              </View>
            </View>
          ))}
        </View>
      </Disclosure>
    </Screen>
  );
}

const styles = StyleSheet.create({
  lifeRow: { flexDirection: 'row' },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  flex: { flex: 1 },
  phaseRow: { flexDirection: 'row', alignItems: 'flex-start' },
  swatch: { width: 12, height: 12, borderRadius: 6, marginTop: 6 },
  square: { width: 14, height: 14, borderRadius: 4 },
  patternRow: { flexDirection: 'row', alignItems: 'flex-start' },
  patternDot: { width: 10, height: 10, borderRadius: 5, marginTop: 6 },
});
