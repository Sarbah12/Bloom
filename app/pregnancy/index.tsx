import Feather from '@expo/vector-icons/Feather';
import { router } from 'expo-router';
import { useState } from 'react';
import { Linking, Pressable, StyleSheet, View } from 'react-native';

import { Bullets, GoNowCard, GuideCard } from '@/components/pregnancy/Guide';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Segmented } from '@/components/ui/Controls';
import { Notice, SectionHeader } from '@/components/ui/Feedback';
import { GradientCard } from '@/components/ui/GradientCard';
import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import {
  ANTENATAL_CHECKS,
  CALL_SOON,
  CONCEIVE_SEE_DOCTOR,
  CONCEIVE_TIPS,
  FIRST_STEPS,
  GO_NOW,
  LABOUR_SIGNS,
  PRECAUTIONS,
  PREGNANCY_DISCLAIMER,
  PREGNANCY_REVIEW,
  PREGNANCY_SOURCES,
  TRIMESTERS,
} from '@/lib/content/pregnancy';
import { isISODate } from '@/lib/cycle/dates';
import { useData } from '@/lib/data/store';
import { useToday } from '@/lib/data/today';
import type { Journey } from '@/lib/data/types';
import { formatDate, plural } from '@/lib/format';
import { confirm } from '@/lib/platform';
import { describeWeeks, nextAntenatalWeek, pregnancyStatus, type Trimester } from '@/lib/pregnancy/weeks';
import { useTheme } from '@/theme/theme';

/** Trying to conceive and pregnancy: tips by trimester, when to go to hospital, precautions. */
export default function Pregnancy() {
  const { data, actions } = useData();
  const journey = data.profile.journey;

  const setJourney = (next: Omit<Journey, 'updatedAt'> | undefined) =>
    actions.updateProfile({ journey: next ? { ...next, updatedAt: new Date().toISOString() } : undefined });

  if (journey?.mode === 'pregnant') return <Pregnant journey={journey} onStop={() => setJourney(undefined)} />;
  if (journey?.mode === 'conceive') return <Conceive onStop={() => setJourney(undefined)} />;
  return <Choose onConceive={() => setJourney({ mode: 'conceive' })} />;
}

function Choose({ onConceive }: { onConceive: () => void }) {
  const { colors, space } = useTheme();
  const option = (icon: 'sun' | 'heart', title: string, body: string, onPress: () => void, testID: string) => (
    <Card onPress={onPress} accessibilityLabel={`${title}. ${body}`} style={{ marginTop: space.md }} testID={testID}>
      <View style={[styles.row, { gap: space.md }]}>
        <View style={[styles.icon, { backgroundColor: colors.primarySoft }]}>
          <Feather name={icon} size={20} color={colors.onPrimarySoft} />
        </View>
        <View style={styles.flex}>
          <Text variant="title3">{title}</Text>
          <Text variant="callout" tone="muted" style={{ marginTop: 2 }}>
            {body}
          </Text>
        </View>
        <Feather name="chevron-right" size={20} color={colors.inkMuted} />
      </View>
    </Card>
  );
  return (
    <Screen
      nav="back"
      eyebrow="Pregnancy"
      title="Trying for a baby, or expecting one?"
      subtitle="Bloom can guide you through it. Everything stays private on your phone."
      testID="pregnancy-choose"
    >
      {option(
        'sun',
        'I’m trying to conceive',
        'How to prepare, timing, and when to see a doctor.',
        onConceive,
        'pregnancy-choose-conceive',
      )}
      {option(
        'heart',
        'I’m pregnant',
        'Your week, tips for each trimester, antenatal visits and when to go to hospital.',
        () => router.push('/pregnancy/due-date'),
        'pregnancy-choose-pregnant',
      )}
      <View style={{ marginTop: space.xl }}>
        <Notice tone="privacy">This stays on your phone and in backups you export yourself. It isn’t sent to the cloud.</Notice>
      </View>
      <Footer />
    </Screen>
  );
}

function Conceive({ onStop }: { onStop: () => void }) {
  const { colors, space } = useTheme();
  return (
    <Screen
      nav="back"
      eyebrow="Pregnancy"
      title="Trying to conceive"
      subtitle="Small steps that make a difference, for you and your partner."
      testID="pregnancy-conceive"
    >
      <GradientCard
        variant="tint"
        onPress={() => router.push('/(tabs)/calendar')}
        accessibilityLabel="See your estimated fertile days on the calendar"
      >
        <View style={[styles.row, { gap: space.md }]}>
          <Feather name="calendar" size={22} color={colors.primary} />
          <View style={styles.flex}>
            <Text variant="headline">Your fertile days</Text>
            <Text variant="footnote" tone="muted" style={{ marginTop: 2 }}>
              See Bloom’s estimate on your calendar. It’s a guide, not a guarantee.
            </Text>
          </View>
          <Feather name="chevron-right" size={20} color={colors.inkMuted} />
        </View>
      </GradientCard>

      {CONCEIVE_TIPS.map((g) => (
        <GuideCard key={g.heading} heading={g.heading} items={g.bullets} />
      ))}

      <View style={{ marginTop: space.lg }}>
        <Notice tone="care" title="See a doctor if">
          {CONCEIVE_SEE_DOCTOR.map((s) => `• ${s}`).join('\n')}
        </Notice>
      </View>

      <Button
        label="I’m pregnant"
        icon="heart"
        size="lg"
        fullWidth
        style={{ marginTop: space.xl }}
        onPress={() => router.push('/pregnancy/due-date')}
        testID="pregnancy-now-pregnant"
      />
      <Button label="Stop showing this" variant="ghost" fullWidth style={{ marginTop: space.sm }} onPress={onStop} />
      <Footer />
    </Screen>
  );
}

function Pregnant({ journey, onStop }: { journey: Journey; onStop: () => void }) {
  const { colors, space } = useTheme();
  const today = useToday();
  const status = journey.dueDate && isISODate(journey.dueDate) ? pregnancyStatus(journey.dueDate, today) : null;
  const [shown, setShown] = useState<Trimester>(status?.trimester ?? 1);
  const guide = TRIMESTERS.find((t) => t.trimester === shown)!;
  const nextVisit = status ? nextAntenatalWeek(status.week) : null;

  const stop = async () => {
    const ok = await confirm(
      'Turn off pregnancy guidance?',
      'Do this if you’ve had your baby or your pregnancy has ended. If you need support, please talk to your health worker.',
      'Turn off',
    );
    if (ok) onStop();
  };

  return (
    <Screen nav="back" eyebrow="Pregnancy" title="Your pregnancy" testID="pregnancy">
      {status ? (
        <GradientCard
          accessibilityLabel={`${describeWeeks(status.week, status.day)} pregnant. Trimester ${status.trimester}. Due ${formatDate(status.dueDate, 'long')}.`}
        >
          <Text variant="eyebrow" color={colors.onHeroMuted}>
            {TRIMESTERS[status.trimester - 1].title}
          </Text>
          <Text variant="display" color={colors.onHero} style={{ marginTop: space.sm }} testID="pregnancy-week">
            {describeWeeks(status.week, status.day)}
          </Text>
          <Text variant="callout" color={colors.onHeroMuted} style={{ marginTop: space.sm }}>
            Due {formatDate(status.dueDate, 'long')} ·{' '}
            {status.daysToGo > 0
              ? `${plural(status.daysToGo, 'day')} to go`
              : status.daysToGo === 0
                ? 'today'
                : `${plural(-status.daysToGo, 'day')} past`}
          </Text>
          <View style={[styles.track, { backgroundColor: 'rgba(255,255,255,0.25)', marginTop: space.lg }]}>
            <View
              style={[
                styles.fill,
                { width: `${Math.min(100, ((status.week * 7 + status.day) / 280) * 100)}%`, backgroundColor: colors.onHero },
              ]}
            />
          </View>
        </GradientCard>
      ) : (
        <Notice
          tone="info"
          title="Add your due date"
          action={<Button label="Add due date" variant="soft" onPress={() => router.push('/pregnancy/due-date')} />}
        >
          Bloom uses it to show your week and the right tips.
        </Notice>
      )}

      <GoNowCard items={GO_NOW} />

      {status && status.week < 12 ? <GuideCard heading="First steps" items={FIRST_STEPS} /> : null}

      <Card style={{ marginTop: space.md }} testID="pregnancy-visits">
        <Text variant="title3" heading>
          Antenatal visits
        </Text>
        <Text variant="callout" tone="muted" style={{ marginTop: 2 }}>
          {nextVisit
            ? nextVisit === 12
              ? 'Your first visit should be before 12 weeks.'
              : `Your next recommended visit is around week ${nextVisit}.`
            : 'You’re past 40 weeks. Stay in close touch with your clinic.'}
        </Text>
        <Text variant="footnote" tone="muted" style={{ marginTop: space.sm }}>
          WHO recommends at least 8: before 12 weeks, then at 20, 26, 30, 34, 36, 38 and 40 weeks.
        </Text>
        <Text variant="headline" style={{ marginTop: space.lg, marginBottom: space.sm }}>
          What happens at visits
        </Text>
        <Bullets items={ANTENATAL_CHECKS} />
      </Card>

      <SectionHeader title="Tips for each trimester" />
      <Segmented<Trimester>
        label="Trimester"
        value={shown}
        onChange={setShown}
        options={[
          { value: 1, label: '1st' },
          { value: 2, label: '2nd' },
          { value: 3, label: '3rd' },
        ]}
      />
      <Card style={{ marginTop: space.md }} testID="pregnancy-trimester">
        <Text variant="title3" heading>
          {guide.title}
        </Text>
        <Text variant="footnote" tone="muted" style={{ marginTop: 2 }}>
          {guide.weeks}
          {status?.trimester === guide.trimester ? ' · You are here' : ''}
        </Text>
        <Text variant="headline" style={{ marginTop: space.lg, marginBottom: space.sm }}>
          What you might notice
        </Text>
        <Bullets items={guide.body} />
        <Text variant="headline" style={{ marginTop: space.lg, marginBottom: space.sm }}>
          What to do
        </Text>
        <Bullets items={guide.tips} />
      </Card>
      {shown === 3 ? (
        <GuideCard
          heading="Signs that labour is starting"
          items={LABOUR_SIGNS}
          caption="Go to your chosen facility when contractions are regular, or straight away if your waters break."
        />
      ) : null}

      <SectionHeader title="Precautions" />
      {PRECAUTIONS.map((g) => (
        <GuideCard key={g.heading} heading={g.heading} items={g.bullets} />
      ))}

      <View style={{ marginTop: space.lg }}>
        <Notice tone="care" title="Contact your clinic soon if you have">
          {CALL_SOON.map((s) => `• ${s}`).join('\n')}
        </Notice>
      </View>

      <Button
        label="Change due date"
        variant="secondary"
        fullWidth
        style={{ marginTop: space.xl }}
        onPress={() => router.push('/pregnancy/due-date')}
      />
      <Button
        label="Turn off pregnancy guidance"
        variant="ghost"
        fullWidth
        style={{ marginTop: space.sm }}
        onPress={stop}
        testID="pregnancy-stop"
      />
      <Footer />
    </Screen>
  );
}

function Footer() {
  const { colors, space } = useTheme();
  return (
    <View style={{ marginTop: space.xl }}>
      <Notice tone="info">{PREGNANCY_DISCLAIMER}</Notice>
      <Text variant="eyebrow" tone="muted" style={{ marginTop: space.xxl, marginBottom: space.sm }} heading>
        Sources
      </Text>
      {PREGNANCY_SOURCES.map((src) => (
        <Pressable
          key={src.url}
          accessibilityRole="link"
          accessibilityLabel={`${src.label}, opens in your browser`}
          onPress={() => Linking.openURL(src.url)}
          style={styles.source}
        >
          <Feather name="external-link" size={15} color={colors.primary} style={{ marginRight: space.sm }} />
          <Text variant="callout" tone="primary" style={styles.flex}>
            {src.label}
          </Text>
        </Pressable>
      ))}
      <Text variant="footnote" tone="muted" style={{ marginTop: space.lg }}>
        {PREGNANCY_REVIEW.status === 'reviewed'
          ? `Clinically reviewed by ${PREGNANCY_REVIEW.by} on ${PREGNANCY_REVIEW.on}.`
          : 'Written from the guidance above. Independent clinical review pending.'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  flex: { flex: 1 },
  icon: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  track: { height: 6, borderRadius: 3, overflow: 'hidden' },
  fill: { height: 6, borderRadius: 3 },
  source: { flexDirection: 'row', alignItems: 'center', minHeight: 44 },
});
