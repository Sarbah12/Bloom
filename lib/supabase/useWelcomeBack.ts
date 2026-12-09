import { useCallback } from 'react';

import { todayISO } from '@/lib/cycle/dates';
import { useData } from '@/lib/data/store';

import { describeAuthError } from './auth';
import { backupWasTurnedOn, syncNow } from './sync';

export type WelcomeBack =
  { restored: true } | { restored: false; reason: 'no-backup' } | { restored: false; reason: 'error'; message: string };

/**
 * Runs once after someone logs in from the welcome screen. It skips the setup
 * questions and, if the account had backup on, brings the history back to
 * this phone and keeps backing up.
 */
export function useWelcomeBack(): (userId: string) => Promise<WelcomeBack> {
  const { data, actions } = useData();

  return useCallback(
    async (userId: string) => {
      let result: WelcomeBack;
      try {
        if (await backupWasTurnedOn()) {
          const merged = await syncNow({ ...data, consents: { ...data.consents, cloudBackup: true } }, userId, todayISO());
          actions.applyCloudMerge(merged);
          actions.updateConsents({ cloudBackup: true });
          result = { restored: true };
        } else {
          result = { restored: false, reason: 'no-backup' };
        }
      } catch (e) {
        result = { restored: false, reason: 'error', message: describeAuthError(e) };
      }
      // Logged in, so no setup questions, whatever happened with the backup.
      if (!data.profile.onboardedAt) actions.updateProfile({ onboardedAt: new Date().toISOString() });
      return result;
    },
    [data, actions],
  );
}
