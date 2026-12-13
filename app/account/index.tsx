import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Segmented, TextField } from '@/components/ui/Controls';
import { EmptyState, Notice } from '@/components/ui/Feedback';
import { ListGroup, ListRow } from '@/components/ui/ListRow';
import { PrivacyPolicyLink } from '@/components/ui/PrivacyPolicyLink';
import { Screen } from '@/components/ui/Screen';
import { SocialSignIn } from '@/components/ui/SocialSignIn';
import { Text } from '@/components/ui/Text';
import { useData } from '@/lib/data/store';
import { formatDate } from '@/lib/format';
import { confirm, notify } from '@/lib/platform';
import { describeAuthError, MIN_PASSWORD, sendPasswordReset, signIn, signUp } from '@/lib/supabase/auth';
import { useLogOut } from '@/lib/supabase/useLogOut';
import { cloudConfigured } from '@/lib/supabase/client';
import { signInWithApple, signInWithGoogle } from '@/lib/supabase/social';
import { recordConsent } from '@/lib/supabase/sync';
import { useCloudSync } from '@/lib/supabase/useCloudSync';
import { useWelcomeBack } from '@/lib/supabase/useWelcomeBack';
import { useTheme } from '@/theme/theme';

type Mode = 'sign-in' | 'sign-up' | 'reset';

/** Why the screen was opened: account and backup, to link a partner, or to log in from the welcome screen. */
type Reason = 'backup' | 'partner' | 'login';

function reasonFrom(param: string | undefined): Reason {
  return param === 'partner' || param === 'login' ? param : 'backup';
}

export default function Account() {
  const { session, status, error, run, lastSyncedAt } = useCloudSync();
  const { data, actions } = useData();
  const { space, colors } = useTheme();
  const { logOut, loggingOut } = useLogOut();
  const reason = reasonFrom(useLocalSearchParams<{ for?: string }>().for);
  const welcomeBack = useWelcomeBack();
  const [restoring, setRestoring] = useState(false);
  const welcomed = useRef(false);

  // Came here to link a partner: once signed in, go straight back to it.
  useEffect(() => {
    if (session && reason === 'partner' && router.canGoBack()) router.back();
  }, [session, reason]);

  // Logged in from the welcome screen: skip the setup questions, bring back
  // the backup if there is one, and go straight into the app.
  useEffect(() => {
    if (!session || reason !== 'login' || welcomed.current) return;
    welcomed.current = true;
    setRestoring(true);
    welcomeBack(session.user.id).then((result) => {
      router.replace('/(tabs)');
      if (result.restored) notify('Welcome back', 'Your history is back on this phone, and backup is on.');
      else if (result.reason === 'no-backup')
        notify(
          'Welcome back',
          'This account has no backup yet, so this phone starts fresh. Log your last period on Today to see your estimates.',
        );
      else
        notify(
          'Welcome back',
          `You’re logged in, but your history couldn’t be brought back yet: ${result.message} Try again from Profile › Account & backup.`,
        );
    });
  }, [session, reason, welcomeBack]);

  if (restoring) {
    return (
      <Screen nav="close" navTitle="Log in" testID="account-restoring">
        <View style={{ alignItems: 'center', marginTop: space.huge, gap: space.lg }}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text variant="title2" heading align="center">
            Bringing back your history…
          </Text>
          <Text variant="callout" tone="muted" align="center">
            This only takes a moment.
          </Text>
        </View>
      </Screen>
    );
  }

  if (!cloudConfigured) {
    return (
      <Screen nav="close" navTitle="Account & backup">
        <EmptyState
          icon="cloud-off"
          title="Backup isn't set up in this build"
          body="Bloom works fully on this phone without an account. Cloud backup will be available once the service is connected."
        />
      </Screen>
    );
  }

  if (!session) return <AuthForm reason={reason} />;

  const toggleBackup = async (next: boolean) => {
    if (next) {
      const ok = await confirm(
        'Back up to your account?',
        'Your periods, check-ins, journal and settings will be copied to Bloom’s secure servers so you can restore them on a new phone. Only your account can read them, and you can turn this off or delete the backup at any time.',
        'Turn on backup',
      );
      if (!ok) return;
    }
    try {
      await recordConsent('cloud_backup', next);
      actions.updateConsents({ cloudBackup: next });
    } catch (e) {
      notify('Couldn’t update backup', describeAuthError(e));
    }
  };

  return (
    <Screen nav="close" navTitle="Account & backup" testID="account">
      <Text variant="title1" heading style={{ marginTop: space.sm }}>
        Your account
      </Text>
      <Text variant="callout" tone="muted" style={{ marginTop: space.xs, marginBottom: space.xl }}>
        Logged in as {session.user.email}
      </Text>

      <ListGroup title="Backup">
        <ListRow
          icon="cloud"
          title="Back up to my account"
          subtitle="Restore your history on a new phone"
          toggle={{ value: data.consents.cloudBackup, onChange: toggleBackup }}
          last={!data.consents.cloudBackup}
        />
        {data.consents.cloudBackup ? (
          <ListRow
            icon="refresh-cw"
            title={status === 'syncing' ? 'Backing up…' : 'Back up now'}
            subtitle={
              lastSyncedAt
                ? `Last backed up ${formatDate(lastSyncedAt.slice(0, 10))}, ${new Date(lastSyncedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
                : 'Not backed up yet'
            }
            onPress={status === 'syncing' ? undefined : run}
            last
          />
        ) : null}
      </ListGroup>
      {status === 'error' && error ? (
        <View style={{ marginBottom: space.xl }}>
          <Notice tone="care" title="Backup didn’t finish">
            {error}
          </Notice>
        </View>
      ) : null}

      <Button label="Log out" icon="log-out" variant="secondary" fullWidth loading={loggingOut} onPress={logOut} testID="account-log-out" />
      <Text variant="footnote" tone="muted" align="center" style={{ marginTop: space.md }}>
        Logging out keeps everything on this phone. To delete your account and backup, use Delete all my data in Profile.
      </Text>
    </Screen>
  );
}

const INTRO: Record<Reason, { title: string; body: string }> = {
  backup: {
    title: 'Back up your history',
    body: 'An account is optional. It lets you restore your data on a new phone. Nothing is uploaded until you turn backup on.',
  },
  login: {
    title: 'Welcome back',
    body: 'Log in to bring back your history. You won’t need to answer the setup questions again.',
  },
  partner: {
    title: 'Log in to link a partner',
    body: 'Partner mode needs an account for each of you, so only your partner can see what you share. Your log stays on this phone, and backup stays off unless you turn it on.',
  },
};

function AuthForm({ reason }: { reason: Reason }) {
  const { space } = useTheme();
  const [mode, setMode] = useState<Mode>('sign-in');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ tone: 'info' | 'care'; text: string } | null>(null);

  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const passwordValid = mode === 'reset' || password.length >= (mode === 'sign-up' ? MIN_PASSWORD : 1);

  const social = async (provider: () => Promise<boolean>) => {
    setBusy(true);
    setMessage(null);
    try {
      await provider();
    } catch (e) {
      setMessage({ tone: 'care', text: describeAuthError(e) });
    } finally {
      setBusy(false);
    }
  };

  const submit = async () => {
    setBusy(true);
    setMessage(null);
    try {
      if (mode === 'sign-in') await signIn(email, password);
      else if (mode === 'sign-up') {
        const { needsConfirmation } = await signUp(email, password);
        if (needsConfirmation) setMessage({ tone: 'info', text: 'Check your inbox to confirm your email, then log in.' });
      } else {
        await sendPasswordReset(email);
        setMessage({ tone: 'info', text: 'If an account exists for that email, a reset link is on its way.' });
      }
    } catch (e) {
      setMessage({ tone: 'care', text: describeAuthError(e) });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen nav="close" navTitle={reason === 'login' ? 'Log in' : reason === 'partner' ? 'Account' : 'Account & backup'} testID="auth">
      <Text variant="title1" heading style={{ marginTop: space.sm }}>
        {mode === 'reset' ? 'Reset your password' : INTRO[reason].title}
      </Text>
      <Text variant="callout" tone="muted" style={{ marginTop: space.xs, marginBottom: space.xl }}>
        {INTRO[reason].body}
      </Text>
      {mode !== 'reset' ? (
        <SocialSignIn busy={busy} onApple={() => social(signInWithApple)} onGoogle={() => social(signInWithGoogle)} />
      ) : null}
      {mode !== 'reset' ? (
        <View style={{ marginBottom: space.xl }}>
          <Segmented<Mode>
            label="Account"
            options={[
              { value: 'sign-in', label: 'Log in' },
              { value: 'sign-up', label: 'Create account' },
            ]}
            value={mode}
            onChange={(m) => {
              setMode(m);
              setMessage(null);
            }}
          />
        </View>
      ) : null}
      <TextField
        label="Email"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        textContentType="emailAddress"
        placeholder="you@example.com"
      />
      {mode !== 'reset' ? (
        <TextField
          label="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoComplete={mode === 'sign-up' ? 'new-password' : 'current-password'}
          textContentType={mode === 'sign-up' ? 'newPassword' : 'password'}
          hint={mode === 'sign-up' ? `At least ${MIN_PASSWORD} characters.` : undefined}
        />
      ) : null}
      {message ? (
        <View style={{ marginBottom: space.lg }}>
          <Notice tone={message.tone}>{message.text}</Notice>
        </View>
      ) : null}
      <Button
        label={mode === 'sign-in' ? 'Log in' : mode === 'sign-up' ? 'Create account' : 'Send reset link'}
        testID="auth-submit"
        size="lg"
        fullWidth
        loading={busy}
        disabled={!emailValid || !passwordValid}
        onPress={submit}
      />
      <View style={{ marginTop: space.md }}>
        <Button
          label={mode === 'reset' ? 'Back to log in' : 'Forgot password?'}
          variant="ghost"
          fullWidth
          onPress={() => {
            setMode(mode === 'reset' ? 'sign-in' : 'reset');
            setMessage(null);
          }}
        />
      </View>
      {mode === 'sign-up' ? <PrivacyPolicyLink /> : null}
    </Screen>
  );
}
