import Constants from 'expo-constants';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Linking, Platform, View } from 'react-native';

import { Segmented } from '@/components/ui/Controls';
import { Notice } from '@/components/ui/Feedback';
import { ListGroup, ListRow } from '@/components/ui/ListRow';
import { supportsWidget } from '@/lib/widget';
import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { CREDIT, PRIVACY_POLICY_URL, SUPPORT_URL, TERMS_URL } from '@/lib/content/links';
import { MEDICAL_DISCLAIMER } from '@/lib/content/phases';
import { useData } from '@/lib/data/store';
import { useRestore } from '@/lib/data/useRestore';
import { removeFromHealth } from '@/lib/health/sync';
import { healthAvailable } from '@/modules/bloom-health';
import { shareExport } from '@/lib/export-file';
import { confirm, notify } from '@/lib/platform';
import { biometricsAvailable, confirmIdentity } from '@/lib/security/AppLock';
import { vaultIsDeviceSecure } from '@/lib/storage/vault';
import { deleteCloudAccount, useSession } from '@/lib/supabase/auth';
import { useLogOut } from '@/lib/supabase/useLogOut';
import { cloudConfigured } from '@/lib/supabase/client';
import { useTheme } from '@/theme/theme';

/** "1.0.0 (4) · iOS", from app.json, so it can never drift from the build. */
const APP_VERSION = (() => {
  const config = Constants.expoConfig;
  const build = Platform.OS === 'ios' ? config?.ios?.buildNumber : Platform.OS === 'android' ? config?.android?.versionCode : undefined;
  const platform = Platform.OS === 'ios' ? 'iOS' : Platform.OS === 'android' ? 'Android' : 'Web';
  return `${config?.version ?? '?'}${build ? ` (${build})` : ''} · ${platform}`;
})();

export default function Profile() {
  const { data, actions } = useData();
  const { space } = useTheme();
  const { session } = useSession();
  const { logOut, loggingOut } = useLogOut();
  const [canLock, setCanLock] = useState(false);
  const prefs = data.preferences;
  const canUseHealth = healthAvailable();

  useEffect(() => {
    biometricsAvailable().then(setCanLock);
  }, []);

  const toggleLock = async (next: boolean) => {
    if (next && !(await confirmIdentity('Turn on App Lock'))) return;
    actions.updatePreferences({ appLock: next });
  };

  const exportData = async () => {
    const stamp = new Date().toISOString().slice(0, 10);
    const shared = await shareExport(`bloom-export-${stamp}.json`, actions.exportJSON());
    if (!shared) notify('Export unavailable', 'Sharing isn’t available on this device.');
  };

  const restoreBackup = useRestore();
  const restore = async () => {
    if (await restoreBackup()) notify('Backup restored', 'Your periods, check-ins and journal are back.');
  };

  const eraseAll = async () => {
    const cloud = session ? ', your cloud backup account' : '';
    const health = prefs.appleHealth ? ', what Bloom added to Apple Health' : '';
    const ok = await confirm(
      'Delete all your data?',
      `This permanently deletes every period, check-in and journal entry on this phone${cloud}${health}. It cannot be undone. Consider exporting first.`,
      'Delete everything',
      true,
    );
    if (!ok) return;
    try {
      if (session) await deleteCloudAccount();
      if (prefs.appleHealth) await removeFromHealth().catch(() => undefined);
      await actions.eraseEverything();
      router.replace('/onboarding');
    } catch (e) {
      notify(
        'Couldn’t delete your cloud account',
        `${e instanceof Error ? e.message : String(e)}\n\nNothing on this phone was deleted. Check your connection and try again.`,
      );
    }
  };

  const reminderCount = [
    data.reminders.periodSoon.enabled,
    data.reminders.dailyCheckIn.enabled,
    data.reminders.fertileWindow.enabled,
    data.reminders.periodDue?.enabled,
    data.reminders.periodCare?.enabled,
  ].filter(Boolean).length;

  return (
    <Screen withTabBar title={data.profile.name ? data.profile.name : 'Profile'} testID="profile">
      <ListGroup title="Tracking">
        <ListRow
          icon="sliders"
          title="Cycle settings"
          value={`${data.cycle.typicalCycleLength} / ${data.cycle.typicalPeriodLength} days`}
          onPress={() => router.push('/settings/cycle')}
        />
        <ListRow
          icon="heart"
          title="Pregnancy"
          value={data.profile.journey?.mode === 'pregnant' ? 'Pregnant' : data.profile.journey?.mode === 'conceive' ? 'Trying' : 'Off'}
          onPress={() => router.push('/pregnancy')}
          testID="profile-pregnancy"
        />
        <ListRow
          icon="book"
          title="Private journal"
          value={String(data.journal.filter((j) => !j.deletedAt).length)}
          onPress={() => router.push('/journal')}
        />
        <ListRow
          icon="package"
          title="Medications"
          value={String(data.medications.filter((m) => !m.deletedAt).length)}
          onPress={() => router.push('/medications')}
          testID="profile-medications"
        />
        {cloudConfigured ? (
          <ListRow
            icon="users"
            title="Partner"
            subtitle="Share your cycle with someone you trust"
            onPress={() => router.push('/partner')}
            testID="profile-partner"
          />
        ) : null}
        <ListRow
          icon="file-text"
          title="Doctor visit report"
          subtitle="A PDF to show at an appointment"
          onPress={() => router.push('/report')}
          testID="profile-report"
        />
        <ListRow
          icon="bell"
          title="Reminders"
          value={reminderCount ? `${reminderCount} on` : 'Off'}
          onPress={() => router.push('/settings/reminders')}
        />
        <ListRow
          icon="sun"
          title="Fertility estimates"
          subtitle="Fertile days and ovulation on your calendar"
          toggle={{ value: prefs.showFertility, onChange: (v) => actions.updatePreferences({ showFertility: v }) }}
          last
        />
      </ListGroup>

      <ListGroup title="Privacy & security">
        {canLock ? (
          <ListRow
            icon="lock"
            title="App Lock"
            subtitle="Open Bloom with Face ID, fingerprint or passcode"
            toggle={{ value: prefs.appLock, onChange: toggleLock }}
          />
        ) : null}
        {supportsWidget ? (
          <ListRow
            icon="grid"
            title="Detailed widget"
            subtitle={
              prefs.widgetDetailed ? 'Shows “Period in 5 days” on your home screen' : 'Off: shows numbers only, no mention of periods'
            }
            toggle={{ value: prefs.widgetDetailed, onChange: (widgetDetailed) => actions.updatePreferences({ widgetDetailed }) }}
            testID="widget-detail"
          />
        ) : null}
        {canUseHealth ? (
          <ListRow
            icon="heart"
            title="Apple Health"
            value={prefs.appleHealth ? 'On' : 'Off'}
            onPress={() => router.push('/settings/health')}
            testID="profile-health"
          />
        ) : null}
        <ListRow icon="shield" title="Privacy & permissions" onPress={() => router.push('/settings/privacy')} />
        <ListRow
          icon="cloud"
          title="Account & backup"
          value={!cloudConfigured ? 'Unavailable' : session ? (data.consents.cloudBackup ? 'Backing up' : 'Logged in') : 'Off'}
          onPress={() => router.push('/account')}
          last
        />
      </ListGroup>

      <ListGroup title="Display">
        <View style={{ padding: space.lg, gap: space.md }}>
          <Text variant="headline">Appearance</Text>
          <Segmented
            label="Appearance"
            options={[
              { value: 'system', label: 'Automatic' },
              { value: 'light', label: 'Light' },
              { value: 'dark', label: 'Dark' },
            ]}
            value={prefs.appearance}
            onChange={(appearance) => actions.updatePreferences({ appearance })}
          />
          <Text variant="headline" style={{ marginTop: space.sm }}>
            Week starts on
          </Text>
          <Segmented
            label="Week starts on"
            options={[
              { value: 1, label: 'Monday' },
              { value: 0, label: 'Sunday' },
            ]}
            value={prefs.weekStartsOn}
            onChange={(weekStartsOn) => actions.updatePreferences({ weekStartsOn })}
          />
          <Text variant="headline" style={{ marginTop: space.sm }}>
            Units
          </Text>
          <Segmented
            label="Units for weight and temperature"
            options={[
              { value: 'metric', label: 'kg · °C' },
              { value: 'imperial', label: 'lb · °F' },
            ]}
            value={prefs.units}
            onChange={(units) => actions.updatePreferences({ units })}
          />
        </View>
      </ListGroup>

      {session ? (
        <ListGroup title="Account">
          <ListRow
            icon="log-out"
            title="Log out"
            subtitle={session.user.email ?? undefined}
            onPress={loggingOut ? undefined : logOut}
            testID="profile-log-out"
            last
          />
        </ListGroup>
      ) : cloudConfigured ? (
        <ListGroup title="Account">
          <ListRow
            icon="log-in"
            title="Log in"
            subtitle="Back up your history and link a partner"
            onPress={() => router.push('/account')}
            testID="profile-log-in"
            last
          />
        </ListGroup>
      ) : null}

      <ListGroup title="Your data">
        <ListRow icon="download" title="Export my data" subtitle="Save a backup file" onPress={exportData} />
        <ListRow icon="upload" title="Restore from a backup" subtitle="Bring your history to this phone" onPress={restore} />
        <ListRow icon="trash-2" title="Delete all my data" destructive onPress={eraseAll} last />
      </ListGroup>

      {!vaultIsDeviceSecure ? (
        <View style={{ marginBottom: space.xxl }}>
          <Notice tone="care" title="Browser preview">
            This preview stores data in the browser without device-level protection. Use the iOS or Android app for real records.
          </Notice>
        </View>
      ) : null}

      <ListGroup title="About">
        <ListRow
          icon="info"
          title="About Bloom"
          subtitle="General information, not medical advice."
          onPress={() => notify('About Bloom', MEDICAL_DISCLAIMER)}
        />
        <ListRow icon="shield" title="Privacy policy" onPress={() => Linking.openURL(PRIVACY_POLICY_URL)} testID="privacy-policy-link" />
        <ListRow icon="file-text" title="Terms of service" onPress={() => Linking.openURL(TERMS_URL)} testID="terms-link" />
        <ListRow icon="help-circle" title="Help & support" onPress={() => Linking.openURL(SUPPORT_URL)} />
        {__DEV__ ? (
          <ListRow
            icon="layout"
            title="Design system"
            subtitle="Tokens and components (development builds only)"
            onPress={() => router.push('/design')}
          />
        ) : null}
        <ListRow icon="smartphone" title="Version" value={APP_VERSION} last />
      </ListGroup>
      <Text variant="footnote" tone="muted" align="center" style={{ marginTop: space.lg }}>
        {CREDIT}
      </Text>
    </Screen>
  );
}
